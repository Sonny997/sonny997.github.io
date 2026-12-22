# 블로그 쓰는 법

블로그 주소는 `https://sonny997.github.io/blog/` 입니다.
GitHub Pages가 Jekyll로 블로그를 만들어 주기 때문에, 마크다운 파일 하나를 `_posts/` 에 올리면 글이 됩니다.
메인 페이지(`index.html`)는 지금처럼 손으로 고치는 파일이고, 블로그를 만들어도 바뀌지 않습니다.

## 파일이 하는 일

| 파일 | 하는 일 |
| --- | --- |
| `_posts/` | 글이 들어가는 곳. 글 하나 = 파일 하나 |
| `_drafts/` | 글 틀(리뷰, 공부, 도구). 여기 있는 파일은 사이트에 올라가지 않음 |
| `_data/reading_path.yml` | Reading path의 다섯 단계 이름과 색. 칸(타일)은 여기 적지 않고, 글을 올릴 때마다 자동으로 생김 |
| `blog/index.html` | 블로그 첫 화면. 고칠 일 없음 |
| `blog/posts.json` | 메인 페이지 Blog 칸이 최신 글 3개를 읽어 가는 목록. 고칠 일 없음 |
| `_layouts/`, `_includes/` | 글 화면 틀 |
| `assets/css/blog.css`, `assets/js/blog.js` | 블로그 모양과 동작. 색은 메인 페이지와 같게 맞춰 둠 |
| `_config.yml` | Jekyll 설정 (글 주소 모양, 시간대) |

## 새 글 쓰기

1. `_drafts/paper-review-template.md` (리뷰), `_drafts/study-template.md` (공부), `_drafts/tools-template.md` (서버·도구 사용법) 중 하나를 복사합니다.
   - 도구 글(`kind: tools`)은 Reading path에 들어가지 않으니 `stage` 는 적지 않습니다.
   - 리뷰 틀은 세 부분입니다.
     - 앞: Abstract, Introduction, Figure 1, Method, Conclusion. Method는 예시 하나를 끝까지 따라가며 단계별로 자세히 씁니다.
     - 가운데: Related Work, Main Results, Ablation Study, Error Analysis, Limitation.
     - 맨 뒤: 연구 노트 표 (Problem부터 Limitation까지 9항목).
     - `<!-- -->` 안의 안내는 화면에 보이지 않습니다.
2. `_posts/` 에 `날짜-영문-이름.md` 로 저장합니다. 예: `_posts/2026-12-10-ego4d.md`
   - 날짜는 꼭 `YYYY-MM-DD-` 로 시작해야 글로 인식됩니다.
   - 이름은 영문 소문자와 `-` 만 쓰세요. 글 주소가 `/blog/2026/12/10/ego4d/` 가 됩니다.
3. 맨 위 `---` 사이(front matter)를 채우고 본문을 씁니다.
4. 저장하고 commit, push 하면 1~2분 뒤 사이트에 보입니다.

```bash
git add _posts/2026-12-10-ego4d.md assets/img/blog/ego4d
git commit -m "Add Ego4D review"
git push
```

## front matter 항목

| 항목 | 뜻 | 꼭 필요? |
| --- | --- | --- |
| `title` | 글 제목 | 필요 |
| `date` | 날짜. 오늘보다 미래면 사이트에 안 보임 | 필요 |
| `kind` | `review` (논문 리뷰), `study` (공부), `tools` (서버·도구 사용법) 중 하나 | 필요 |
| `stage` | Reading path 단계 번호 0~4. 적으면 그 단계에 이 글의 칸이 하나 생김 | 권장 |
| `short` | 짧은 이름 (예: `"Ego4D"`). Reading path 칸과 Paper chain에 보이고, 다른 글이 이 글을 찾을 때 쓰는 이름 | 권장 |
| `summary` | 목록과 메인 페이지 카드에 보이는 한두 문장 | 권장 |
| `tldr` | 글 맨 위 "In one line" 상자 | 선택 |
| `topics` | 주제 태그. 블로그 목록에서 눌러 거를 수 있음 | 권장 |
| `venue` | 학회·연도 (예: `"CVPR 2022"`) | 리뷰면 권장 |
| `paper` | 논문 정보 상자: `title`, `authors`, `url`, `code`, `project` | 리뷰면 권장 |
| `builds_on` | 이 논문이 바탕으로 삼은 논문들. `"EPIC-KITCHENS (ECCV 2018)"` 처럼 이름 (학회) 로 씀 | 선택 |
| `read_next` | 이어서 읽을 논문들. 쓰는 법은 `builds_on` 과 같음 | 선택 |
| `thumb` | 목록에 보일 작은 그림 경로 | 선택 |

글자에 `:` 나 `[` 가 들어가면 `"..."` 로 감싸 주세요.

## 그림

`assets/img/blog/<글 이름>/` 폴더에 넣고 본문에 이렇게 씁니다. 바로 다음 줄에 `*...*` 를 쓰면 그림 설명이 됩니다.

```markdown
![Ego4D 데이터 예시](/assets/img/blog/ego4d/fig1.png)
*Figure 1. 그림 설명*
```

긴 변 1600px 정도로 줄이면 페이지가 빨리 열립니다.

## 수식

수식은 `$$ ... $$` 로 씁니다 (KaTeX로 그려짐).

- 문장 안에 쓰면 글자 사이 수식: `온도 $$\tau$$ 가 작으면`
- 위아래를 빈 줄로 띄워 따로 쓰면 가운데 큰 수식

```markdown
$$
\mathrm{Attention}(Q, K, V) = \mathrm{softmax}\left(\frac{QK^\top}{\sqrt{d_k}}\right) V
$$
```

주의할 점
- 수식 안에 `{{` 나 `{%` 가 들어가면 Jekyll이 오류를 냅니다. 그 부분을 `{% raw %}` 와 `{% endraw %}` 로 감싸거나 `{ {` 처럼 띄워 주세요.
- 표 안의 수식에서 `|` 는 `\vert` 로 쓰세요.

## 강조 상자

인용(`>`) 바로 다음 줄에 붙여 쓰면 색이 들어간 상자가 됩니다.

```markdown
> 이 식이 결국 말하는 것.
{: .key}

> 읽으면서 든 의문.
{: .question}

> 조심할 점 (도구 글에서 주로 씀).
{: .warn}
```

## Reading path 와 Paper chain

- Reading path는 미리 정해 둔 목록이 아니라, 글을 올릴 때마다 칸이 하나씩 생기는 방식입니다.
  글의 `stage` 에 0~4를 적으면 그 단계에 칸이 생기고, 단계 안에서는 먼저 쓴 글이 앞에 옵니다.
- 단계 이름과 색은 `_data/reading_path.yml` 에서 바꿉니다. 번호(`id`)는 글이 가리키므로 그대로 두세요.
- Paper chain의 `builds_on`, `read_next` 는 `"VSI-Bench (CVPR 2025)"` 처럼 이름과 학회를 적습니다.
  나중에 `short: "VSI-Bench"` 인 리뷰를 올리면, 예전 글들의 그 칸이 자동으로 새 리뷰 링크로 바뀝니다.
  이름은 대소문자와 띄어쓰기를 무시하고 맞춥니다 (`Depth Anything 3` 과 `depth-anything-3` 은 같은 이름).

## 잘 안 될 때

- 글이 안 보임: 파일 이름이 `YYYY-MM-DD-이름.md` 인지, `date` 가 미래가 아닌지 확인합니다.
- 사이트가 안 바뀜: GitHub 저장소의 **Actions** 탭에서 `pages build and deployment` 가 빨간색이면 눌러서 오류 줄을 봅니다. 대부분 front matter 따옴표나 수식 안 `{{` 문제입니다.
