---
title:          "Numerical Marginal Decoding for Video Temporal Grounding"
title_zh:       "面向视频时序定位的数值边缘解码"
date:           2026-12-01 00:02:00 +0800
selected:       true
pub:            "AAAI Conference on Artificial Intelligence (AAAI)"
pub_short:      "AAAI"
pub_last:       ' <span class="badge badge-pill badge-publication badge-danger">CCF-A</span>'
pub_date:       "2027"
abstract: >-
  Greedy decoding collapses the implicit distribution over temporal intervals that an MLLM assigns to timestamp tokens, yet under graded overlap evaluation the Bayes-optimal prediction depends on its full shape. We propose NuMD, a training-free framework that estimates this marginal via constrained sampling with importance correction (with provable convergence) and minimizes Bayes risk, yielding consistent gains over greedy decoding on five benchmarks.
abstract_zh: >-
  贪心解码将 MLLM 对时间戳 token 隐式定义的时序区间分布坍缩为单点，而在分级重叠评价下贝叶斯最优预测取决于该分布的完整形状。提出训练无关的数值边缘解码框架 NuMD，通过带重要性校正的约束采样估计边缘分布（具备收敛保证）并最小化贝叶斯风险，在 5 个基准上一致优于贪心解码。
cover:          /assets/images/covers/publications/2027-aaai-numd.jpg
keywords:
  - Video Temporal Grounding
  - Multimodal LLM
  - Bayesian Decoding
  - Importance Sampling
authors:
  - Ao Li
  - Yongxin Ge
  - Huijun Liu
  - Wenshi Li
  - Heng Zhao
  - Joey Tianyi Zhou
links:
  Paper: https://arxiv.org/abs/2612.41914
  Code: https://github.com/LiAo365/NuMD-AAAI27
---
