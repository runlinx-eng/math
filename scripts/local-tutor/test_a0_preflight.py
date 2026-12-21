import unittest
from unittest.mock import patch, Mock
import a0_preflight as a


class HardwareTests(unittest.TestCase):
    def report(self):
        return {"platform": {"system": "Windows", "bits": 64, "machine": "AMD64"},
                "pythonVersion": [3, 11, 9], "ramTotalMiB": 36 * 1024, "cacheVolumeFreeMiB": 60 * 1024,
                "gpu": {"devices": a.parse_gpu_csv("NVIDIA GeForce RTX 2070, 580.1, 7.5, 8192, 6500\n")}}

    def test_target_candidate(self):
        result = a.assess(self.report())
        self.assertEqual(result["status"], "ready-to-attempt")
        self.assertEqual(result["eligibleGpuIndices"], [0])
        self.assertFalse(result["inferenceVerified"])

    def test_busy_gpu_and_wrong_platform(self):
        report = self.report()
        report["gpu"]["devices"][0]["freeMiB"] = 4000
        report["platform"]["system"] = "Linux"
        result = a.assess(report)
        self.assertEqual(result["status"], "needs-attention")
        self.assertEqual(len(result["blockers"]), 2)

    def test_no_driver_or_missing_capability(self):
        for gpus in ([], a.parse_gpu_csv("RTX 2070, 580.1, 8192, 6500", False)):
            report = self.report()
            report["gpu"]["devices"] = gpus
            self.assertEqual(a.assess(report)["status"], "needs-attention")

    def test_disk_and_ram_thresholds(self):
        report = self.report()
        report["cacheVolumeFreeMiB"] = 24 * 1024
        report["ramTotalMiB"] = None
        self.assertEqual(len(a.assess(report)["blockers"]), 2)

    def test_csv_multiple_devices_and_na(self):
        gpus = a.parse_gpu_csv('"GPU, first", 580.1, 7.5, 8192, N/A\nGPU2, 580.1, 8.6, 12288, 12000\n')
        self.assertEqual(gpus[0]["name"], "GPU, first")
        self.assertIsNone(gpus[0]["freeMiB"])
        self.assertEqual(gpus[1]["freeMiB"], 12000)

    @patch("a0_preflight.shutil.which", return_value=None)
    def test_missing_smi(self, which):
        self.assertEqual(a.gpu_probe()["status"], "nvidia-smi-not-found")

    @patch("a0_preflight.subprocess.run")
    @patch("a0_preflight.shutil.which", return_value="nvidia-smi")
    def test_older_driver_fallback(self, which, run):
        run.side_effect = [Mock(returncode=1), Mock(returncode=0, stdout="GPU, 580.1, 8192, 6500")]
        self.assertIsNone(a.gpu_probe()["devices"][0]["computeCapability"])
        self.assertEqual(run.call_count, 2)

    @patch("a0_preflight.public_json", side_effect=AssertionError("network forbidden"))
    def test_probe_never_fetches_model(self, fetch):
        report = a.probe(".")
        self.assertEqual(report["schema"], "math-local-tutor-a0-hardware/1")
        self.assertFalse(report["assessment"]["inferenceVerified"])
        fetch.assert_not_called()


class ModelLockTests(unittest.TestCase):
    def setUp(self):
        self.base = {"id": a.BASE, "sha": "a" * 40, "cardData": {"license": "apache-2.0"},
                     "siblings": [{"rfilename": "model-1.safetensors", "size": 100, "lfs": {"sha256": "c" * 64}}]}
        self.adapter = {"id": a.ADAPTER, "sha": "b" * 40, "siblings": [{"rfilename": "adapter_model.safetensors", "size": 5}]}
        self.config = {"base_model_name_or_path": a.BASE, "peft_type": "LORA", "task_type": "CAUSAL_LM", "r": 16}

    def run_lock(self):
        values = iter([self.base, self.adapter, self.config])
        urls = []
        def fetch(url):
            urls.append(url)
            return next(values)
        result = a.resolve_models(fetch)
        self.assertEqual(len(urls), 3)
        self.assertIn("/raw/" + "b" * 40 + "/adapter_config.json", urls[2])
        self.assertTrue(all(url.startswith("https://huggingface.co/") for url in urls))
        return result

    def test_pins_without_claiming_download_or_license(self):
        result = self.run_lock()
        self.assertEqual(result["base"]["revision"], "a" * 40)
        self.assertEqual(result["base"]["weights"][0]["sha256"], "c" * 64)
        self.assertIsNone(result["adapter"]["license"])
        self.assertTrue(result["licenseReviewRequired"])
        self.assertFalse(result["weightsDownloaded"])
        self.assertFalse(result["inferenceVerified"])

    def test_short_revision_rejected(self):
        self.base["sha"] = "main"
        with self.assertRaises(ValueError):
            self.run_lock()

    def test_wrong_base_rejected(self):
        self.config["base_model_name_or_path"] = "another/model"
        with self.assertRaises(ValueError):
            self.run_lock()

    def test_identity_mismatch_rejected(self):
        self.adapter["id"] = "another/model"
        with self.assertRaises(ValueError):
            self.run_lock()

    def test_no_adapter_weights_rejected(self):
        self.adapter["siblings"] = [{"rfilename": "grid_search/a/adapter_model.safetensors"}]
        with self.assertRaises(ValueError):
            self.run_lock()


if __name__ == "__main__":
    unittest.main()
