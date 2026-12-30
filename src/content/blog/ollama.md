---
title: "使用Ollama本地运行大模型"
summary: "从安装Ollama到成功在自己电脑运行LLM"
date: "2026-12-29"
tags: ["Ollama", "qwen:4B"]
---

最近在学习agent开发的技术栈，期间免不了频繁通过 api 调用 LLM ，偶尔的简单任务还好，可当上下文和调用次数多起来，费用还是能让人感觉到成本的。别的不说，实验跑着跑着，两个脆皮捏捏就没了。所以，我就在本地通过 ollama 下载了 qwen3:4b，每次需要 LLM 的任务直接从在本地调用 qwen3:4b。降本效果立竿见影，除了花了电费，就没了其他成本。

## 什么是 ollama

先说明我本地的环境：8GB独立显存的5060，根据 codex 建议，agent 开发的学习先从 qwen3:4b 开始（参数量为 4 B）

```python
from openai import OpenAI

LLM_API_KEY = "ollama"
LLM_BASE_URL = "http://localhost:11434/v1/"
LLM_MODEL_NAME = "qwen3:4b"

client = OpenAI(
    api_key=LLM_API_KEY,
    base_url=LLM_BASE_URL,
)

response = client.chat.completions.create(
    model=LLM_MODEL_NAME,
    messages=[
        {"role": "user", "content": "ollama 是什么？"}
    ]
)

print(response.choices[0].message.content)
```

这段介绍就来自以上代码：**Ollama**是一个**开源的本地运行大型语言模型（LLM）的工具**。它的核心目标是让开发者和普通用户**无需依赖云服务**，就能在自己的设备上安全、高效地部署和使用大型语言模型（如 Llama、Mistral 等）。本地运行LLM，有两个优势：一是省钱，二是安全（不需要联网，数据全部在本地，不会上云）。

我还把 “ollama 是什么？” 这句话分别发给了目前的各家大模型，比如deepseek、 chatgpt等，确实回答的要比我们使用的 qwen3:4b 要好一些，比如会提到 “**自动量化，适配普通硬件**：模型库中的模型大多经过 **4 位量化**压缩，体积缩小到原来的约四分之一”、“Ollama 的底层核心依赖于 **llama.cpp**——一个用 C/C++ 编写的高性能推理引擎，负责真正完成模型加载和计算。Ollama 在它之上增加了一层**模型管理、服务封装和标准化 API**，让你不必直接和底层引擎打交道。在 Apple Silicon 的 Mac 上，它还会自动利用苹果的 **MLX** 框架来加速推理。”等，确实介绍的更全面细致。

### 如何在本地使用Ollama运行LLM

1. 要先下载 Ollama ，官网传送——[Download Ollama on Windows](https://ollama.com/download)，选择不同系统后复制指令即可或者选择手动下载。我是选的手动下载，然后在 cmd 路由到安装包路径下执行 .\OllamaSetup.exe /DIR="D:\Ollama\app" 把 Ollama 安装到了 d 盘目录下，之后修改 LLM 的存储位置，以下就是将模型存储到 D:\Ollama\models 路径下

   ```bash
   [Environment]::SetEnvironmentVariable(
       "OLLAMA_MODELS",
       "D:\Ollama\models",
       "User"
   )
   ```

   ![image-20261230115414143](ollama.assets/image-20261230115414143.png)

2. 可以执行 `ollama -v` 检查是否下载成功；ollama 下载成功后，就到下载模型了，执行 `ollama pull qwen3:4b`，这就会下载qwen3:4b 这个模型，`ollama list`可以查看本地下载过的 LLM 。

3. Ollama 安装完、模型下载完，就可以执行前边调用 LLM 代码了

总结来说就两个点：先安装 Ollama、再下载 LLM。为了 c 盘着想，把 Ollama 这个 app 和以后用 Ollama 下载的 LLM 都保存到其他盘。如果有codex、cc等 agent，可以直接告诉它帮你安装 Ollama、下载某个模型（如何选择模型也可以问codex，它会根据你本地环境给你推荐的），记得告诉它把 Ollama 安装在哪，模型下载在哪，然后你就可以站起来活动活动身子或者上个厕所了。

## qwen3:4b

`qwen3:4b` 是阿里巴巴通义千问团队推出的第三代大语言模型中的 **40 亿参数稠密模型（Dense Model）**，采用 Decoder-only Transformer 架构支持思考模式、非思考模式以及工具调用。`ollama pull qwen3:4b`下载的是经过 **Q4_K_M 量化**的版本，模型文件大小约为 2.5 GB，经过了预训练和后训练。

### 不同精度模型权重大小

| 精度       | 每个参数位数 | 理论权重大小      |
| ---------- | ------------ | ----------------- |
| FP32       | 32 bit       | 16.09 GB          |
| BF16       | 16 bit       | 8.04 GB           |
| FP16       | 16 bit       | 8.04 GB           |
| INT8       | 8 bit        | 4.02 GB           |
| INT4       | 4 bit        | 2.01 GB           |
| **Q4_K_M** | 混合量化     | **实际约 2.5 GB** |

感兴趣可以使用 参数量 * 每个参数位数 计算结果，但运行时还需要KV Cache、中间激活值、CUDA 计算缓冲区、推理框架运行开销等，所以实际显存消耗量要更大，所以为了实验正常进行，还是要确保模型权重大小明显小于显存大小的。

### 性能

以下代码查看了当前 qwen3:4b 本地运行的上下文窗口和 token 生成速度

```python
import requests

LLM_MODEL_NAME = "qwen3:4b"
OLLAMA_HOST = "http://localhost:11434"

# 1. 上下文窗口
# /api/show 返回模型元数据，model_info 里的 "<架构>.context_length" 是模型支持的最大上下文长度
info = requests.post(f"{OLLAMA_HOST}/api/show", json={"model": LLM_MODEL_NAME}).json()
model_info = info["model_info"]
arch = model_info["general.architecture"]
print("模型最大上下文窗口(context_length):", model_info.get(f"{arch}.context_length"))
print("Modelfile 参数:", info.get("parameters") or "(未设置，如未设置 num_ctx 则使用 Ollama 运行时默认值)")

# /api/ps 查看当前已加载实例实际生效的 context_length
for m in requests.get(f"{OLLAMA_HOST}/api/ps").json().get("models", []):
    if m["model"] == LLM_MODEL_NAME:
        print("当前加载实例生效的 context_length:", m.get("context_length"))

# 2. 每秒 token 吞吐速度
# 用 Ollama 原生 /api/chat，响应里带 eval_count / eval_duration(纳秒) 等精确计时字段
resp = requests.post(
    f"{OLLAMA_HOST}/api/chat",
    json={
        "model": LLM_MODEL_NAME,
        "messages": [{"role": "user", "content": "ollama 是什么？"}],
        "stream": False,
    },
)
resp.raise_for_status()
data = resp.json()
print("\n回答:\n" + data["message"]["content"])

eval_count = data.get("eval_count", 0)
eval_duration = data.get("eval_duration", 0) / 1e9  # 纳秒 -> 秒
prompt_eval_count = data.get("prompt_eval_count", 0)
prompt_eval_duration = data.get("prompt_eval_duration", 0) / 1e9

print(f"\n提示词 token 数: {prompt_eval_count}, 预填充耗时: {prompt_eval_duration:.2f}s")
print(f"输出 token 数: {eval_count}, 生成耗时: {eval_duration:.2f}s")
if eval_duration > 0:
    print(f"生成速度: {eval_count / eval_duration:.2f} tokens/s")
# 预填充：生成KV Cache，并产出第一个Token
if prompt_eval_duration > 0:
    print(f"预填充速度: {prompt_eval_count / prompt_eval_duration:.2f} tokens/s")
```

输出结果：

```bash
模型最大上下文窗口(context_length): 262144
当前加载实例生效的 context_length: 4096
提示词 token 数: 15, 预填充耗时: 0.02s
输出 token 数: 2029, 生成耗时: 28.46s
生成速度: 71.30 tokens/s
预填充速度: 838.50 tokens/s
```

## Ollama接口

Ollama 在同一个端口 `11434` 上提供了多套 API，主要有两种：

| 接口类型        | Base URL                    | 对话接口            |
| --------------- | --------------------------- | ------------------- |
| Ollama 原生 API | `http://localhost:11434`    | `/api/chat`         |
| OpenAI 兼容 API | `http://localhost:11434/v1` | `/chat/completions` |

### 1. 使用 OpenAI SDK

```python
from openai import OpenAI

client = OpenAI(
    base_url="http://localhost:11434/v1/",
    api_key="ollama"
)

response = client.chat.completions.create(
    model="qwen3:4b",
    messages=[
        {"role": "user", "content": "你好"}
    ]
)

print(response.choices[0].message.content)
```

OpenAI SDK 会自动拼接请求路径：

```python
base_url
    http://localhost:11434/v1/
                +
    chat/completions
                ↓
    http://localhost:11434/v1/chat/completions
```

如果你去掉 `/v1/`，最终请求地址就会变成：

```
http://localhost:11434/chat/completions
```

Ollama 没有这个标准路由，通常会返回 `404 Not Found`。

### 2. 使用 Ollama 原生 SDK

如果使用 Ollama 自己的 Python SDK，就可以直接使用根地址。

```python
from ollama import Client

client = Client(
    host="http://localhost:11434"
)

response = client.chat(
    model="qwen3:4b",
    messages=[
        {"role": "user", "content": "你好"}
    ]
)

print(response.message.content)
```

实际请求地址为：

```
http://localhost:11434/api/chat
```

### 3. 从服务端路由理解

你可以把 Ollama 理解为一个类似 FastAPI 的后端服务。

```
http://localhost:11434
│
├── /                         服务状态
│
├── /api/                     Ollama 原生接口
│   ├── chat
│   ├── generate
│   ├── embed
│   ├── tags
│   └── ps
│
└── /v1/                      OpenAI 兼容接口
    ├── chat/completions
    ├── completions
    ├── embeddings
    └── models
```

其中 `v1` 是 API 的版本标识，即 Version 1。

### 4. 为什么推荐使用 OpenAI 兼容接口？

因为你正在学习智能体开发，使用统一接口可以方便地切换不同模型服务商。

| 模型服务 | base_url                      |
| -------- | ----------------------------- |
| OpenAI   | `https://api.openai.com/v1`   |
| DeepSeek | `https://api.deepseek.com/v1` |
| Ollama   | `http://localhost:11434/v1`   |
| vLLM     | `http://localhost:8000/v1`    |

