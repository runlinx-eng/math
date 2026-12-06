# A0 - 本地数学助教实机准备（实验，不是产品接入）

任务 #490；基线 main `58122b1286fda3b030cd5188b62903e003759c49`。

## 1. 先检查目标电脑

目标是 Windows 11 x64 / RTX 2070 / 36 GB RAM / 约 60 GB 可用磁盘。Mac 上已有数学系统保持原状。此步骤只读取硬件信息，不安装程序、不下载模型、不接触学习记录，也不启动服务。

安装了 Python 3.10 或更新版本时，在 Windows PowerShell 中进入仓库根目录，运行：

```powershell
py -3 scripts/local-tutor/a0_preflight.py --cache-dir .
```

如果计划将模型缓存放到其他磁盘，请把 `.` 换成该盘上计划使用的缓存目录。工具只查看对应卷的剩余空间，不创建目录。没有 Python 时先执行 `nvidia-smi`，不必为检查先安装 CUDA Toolkit。

报告只包含平台、Python 和相关软件包版本、显卡型号/驱动/计算能力/显存、总内存、指定缓存卷的可用空间；不包含用户名、序列号、机器名、学习记录或目录路径。`ready-to-attempt` 表示符合本次试验的保守筛选值（计算能力至少 7.5、总显存至少 7 GiB、空闲显存至少 5 GiB、RAM 24 GiB、缓存卷空闲 25 GiB）；不是推理通过或厂商最低要求。`needs-attention` 要按报告原因处理或调整方案。退出码 0 / 2 / 1 分别为可尝试 / 需检查 / 工具执行错误。

## 2. 模型身份与许可（只查公开元数据）

- 基座：[Qwen/Qwen3.5-4B](https://huggingface.co/Qwen/Qwen3.5-4B)。模型卡标注 Apache-2.0，仓库文件页约 9.34 GB。
- 候选：[IITM-2026T3-DSAI-GROUP2/qwen3.5-4b-socratic-tutor](https://huggingface.co/IITM-2026T3-DSAI-GROUP2/qwen3.5-4b-socratic-tutor)。模型卡说明它是 PEFT LoRA 适配器，最终权重文件约 85 MB，并非独立 4B 模型。适配器许可仍需核实；公开可访问不是已获再分发许可。
- 作者的 100 个上下文评估不是中文数学教学或防泄漏的生产保证。

在明确允许访问 Hugging Face 时，另运行：

```powershell
py -3 scripts/local-tutor/a0_preflight.py --resolve-models
```

该命令仅访问两个固定公开模型的 API 元数据和精确适配器版本的 `adapter_config.json`，不会下载权重。成功报告包含两个完整 commit SHA、许可字段（缺失为 null）、权重文件名称/大小/发布方提供的 SHA256（缺失为 null）、LoRA 配置。若接口不可访问或配置不符则失败，不生成可冒充成功的版本锁。报告中的发布方摘要不是本地权重已计算的哈希。`licenseReviewRequired` 始终为 true，直到另行核对模型、适配器及数据许可。只做许可允许的本地研究评估，不随数学项目分发权重，不默认商业使用。

资料查询日期：2026-12-01。显卡量化支持参考 [bitsandbytes 安装指南](https://huggingface.co/docs/bitsandbytes/installation)；文本模型类参考 [Transformers Qwen3.5 文档](https://huggingface.co/docs/transformers/model_doc/qwen3_5)。

## 3. 后续实机验证合同

先根据实机报告确定环境及模型版本。首选隔离 Python 虚拟环境、兼容的 CUDA 版 PyTorch、Transformers + PEFT + bitsandbytes；RTX 2070 以 4 位 NF4 / FP16 计算作为初次候选，不假定 BF16 硬件支持。优先短文本上下文，关闭显式 thinking，保留一个模型实例进行原版与适配器对照。具体依赖锁及加载路径须经实际兼容验证，不能把模型卡例程视为运行成功。下载前明确选择缓存盘与许可边界；实际获取完整版本的模型文件后计算 SHA256 并保存环境版本，断网重复加载与生成。首轮报告记录冷启动、首字延迟、生成速度、峰值显存/内存和实际磁盘占用。不同模板/采样参数的运行结果不得混用。

本提交只实现硬件与公开元数据预检。没有安装依赖、下载权重、推理、教学评分、开启端口、读取题库或修改生产页面。真实 Windows / GPU / 模型文件 / 许可 / A0 性能及 A1 中文防泄漏仍待验收。

## 4. 本地工具测试

```powershell
py -3 -m unittest discover -s scripts/local-tutor -p "test_a0_preflight.py" -v
```

测试覆盖 RTX 2070 合成报告、低资源/缺驱动/旧驱动、多个 GPU、默认模式不访问模型 API，以及合成公开元数据中的精确版本、许可缺失、模型身份和 LoRA 配置不匹配拒绝。合成样本及 Linux 无 GPU 的脚本执行不能代替 Windows 实测。
