---
# 공부(개념·이론·로직) 글 틀. _posts/2026-12-11-infonce.md 처럼 복사해서 쓰세요.
title: "InfoNCE 수식 전개"
date: 2026-12-11
kind: study
short: "InfoNCE"
stage: 0
topics: ["Contrastive Learning", "Math"]
summary: "목록에 보이는 한두 문장 요약"
tldr: "이 개념을 한 줄로 말하면"
builds_on: []
read_next: ["CLIP (ICML 2021)"]
---

## 왜 필요한가

이 개념이 어떤 문제를 풀려고 나왔는지 씁니다.

## 직관

그림이나 예시로 먼저 감을 잡습니다.

## 수식 전개

한 줄씩, 각 단계에서 무엇이 바뀌었는지 적습니다.

$$
p(t \mid v) = \frac{\exp(s(v, t)/\tau)}{\sum_{j=1}^{N} \exp(s(v, t_j)/\tau)}
$$

문장 안에서는 $$s(v, t)$$ 처럼 씁니다.

## 코드로 확인

```python
import torch
import torch.nn.functional as F

def info_nce(v, t, tau=0.07):
    v, t = F.normalize(v, dim=-1), F.normalize(t, dim=-1)
    logits = v @ t.T / tau
    labels = torch.arange(len(v), device=v.device)
    return F.cross_entropy(logits, labels)
```

## 정리

> 오늘 이해한 것을 내 말로 세 줄.
{: .key}
