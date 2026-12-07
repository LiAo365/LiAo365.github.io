---
title:          "Content-Aware Interpretable Road Damage Detection Model"
title_zh:       "内容感知的可解释性路面病害检测模型"
date:           2024-01-01 00:01:00 +0800
selected:       false
pub:            "Journal of Computer Research and Development (计算机研究与发展)"
pub_short:      "CRAD (计算机研究与发展)"
pub_last:       ' <span class="badge badge-pill badge-publication badge-warning">CCF Chinese T1</span>'
pub_date:       "2024"
abstract: >-
  Pavement distress occupies a tiny fraction of high-res road images, so standard downsampling loses most of the signal. We let interpretability analysis guide the architecture and propose the Adaptive Perception Module (APM) — large-kernel convolutions with residual downsampling to keep low-level detail, plus attention to highlight damage regions. Plug-and-play, no extra supervision; classification accuracy up to 84.47%.
abstract_zh: >-
  针对实景高分辨率路面图像中病害前景占比极低、常规下采样丢失逾 95% 像素信息导致漏检的问题，以可解释性分析作为先验指导网络结构设计，提出即插即用的内容自适应感知模块 (APM)：以大核卷积与残差降采样保留低层丰富特征，结合注意力机制激活病害区域并抑制背景噪声；经联合学习实现无额外监督训练，分类准确率最高提升至 84.47%。
cover:          /assets/images/covers/publications/2024-crad-road-damage.jpg
keywords:
  - Road Damage Detection
  - Interpretability
  - Content-aware Modeling
authors:
  - Ao Li
  - Yongxin Ge
  - Huijun Liu
  - Chunhua Yang
  - Xiuzhuang Zhou
links:
  Paper: https://crad.ict.ac.cn/article/doi/10.7544/issn1000-1239.202220795
  Code: https://github.com/LiAo365/APM
---
