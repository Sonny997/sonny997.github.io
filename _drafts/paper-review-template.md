---
# 논문 리뷰 틀. 이 파일을 _posts/ 로 복사하고 이름을 2026-12-10-ego4d.md 처럼 바꿔 쓰세요.
title: "논문 이름 리뷰"
date: 2026-12-10
kind: review
short: "Ego4D"
stage: 3
venue: "CVPR 2022"
paper:
  title: "논문 전체 제목"
  authors: "First Author et al."
  url: "https://arxiv.org/abs/0000.00000"
  code: ""
  project: ""
topics: ["Egocentric", "Dataset"]
summary: "블로그 목록과 메인 페이지 카드에 보이는 한두 문장 요약"
tldr: "이 논문을 한 줄로 말하면"
builds_on: ["EPIC-KITCHENS (ECCV 2018)"]
read_next: ["EgoVLP (NeurIPS 2022)", "EgoSchema (NeurIPS 2023)"]
thumb: ""
---

## 풀려는 문제

기존 방법은 무엇을 못 하고, 그게 왜 중요한지 씁니다.

## 핵심 아이디어

![논문 그림 1](/assets/img/blog/ego4d/fig1.png)
*Figure 1. 그림 아래에 보일 설명*

## 핵심 수식 하나 전개

$$
\mathcal{L} = -\log \frac{\exp(\mathrm{sim}(v, t)/\tau)}{\sum_{j} \exp(\mathrm{sim}(v, t_j)/\tau)}
$$

- $$v$$, $$t$$: 비디오와 텍스트 임베딩
- $$\tau$$: 온도. 작을수록 분포가 날카로워짐

> 이 식이 결국 말하는 것을 내 말로 한 문장.
{: .key}

## 실험에서 본 것

표의 숫자를 옮기기보다, 이 실험이 무엇을 보여 줬는지 씁니다.

## 한계와 내 의문

> 읽으면서 든 의문이나, 내 연구와 이어지는 점.
{: .question}

## 다음에 읽을 논문

맨 위 `builds_on`, `read_next` 에 적은 논문이 글 아래 Paper chain 칸에 자동으로 보입니다.
여기에는 왜 그 논문으로 이어지는지 한두 줄만 씁니다.
