# 블로그 쓰는 법

블로그 주소는 `https://sonny997.github.io/blog/` 입니다.
GitHub Pages가 Jekyll로 블로그를 만들어 주기 때문에, 마크다운 파일 하나를 `_posts/` 에 올리면 글이 됩니다.
메인 페이지(`index.html`)는 지금처럼 손으로 고치는 파일이고, 블로그를 만들어도 바뀌지 않습니다.

## 파일이 하는 일

| 파일 | 하는 일 |
| --- | --- |
| `_posts/` | 글이 들어가는 곳. 글 하나 = 파일 하나 |
| `_drafts/` | 글 틀(리뷰, 공부). 여기 있는 파일은 사이트에 올라가지 않음 |
| `_data/reading_path.yml` | 블로그의 Reading path (읽을 논문 순서). 논문을 더하거나 순서를 바꿀 때 고침 |
| `blog/index.html` | 블로그 첫 화면. 고칠 일 없음 |
| `blog/posts.json` | 메인 페이지 Blog 칸이 최신 글 3개를 읽어 가는 목록. 고칠 일 없음 |
| `_layouts/`, `_includes/` | 글 화면 틀 |
| `assets/css/blog.css`, `assets/js/blog.js` | 블로그 모양과 동작. 색은 메인 페이지와 같게 맞춰 둠 |
| `_config.yml` | Jekyll 설정 (글 주소 모양, 시간대) |

## 새 글 쓰기

1. `_drafts/paper-review-template.md` (리뷰) 또는 `_drafts/study-template.md` (공부)를 복사합니다.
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
| `kind` | `review` (논문 리뷰) 또는 `study` (공부) | 필요 |
| `summary` | 목록과 메인 페이지 카드에 보이는 한두 문장 | 권장 |
| `tldr` | 글 맨 위 "In one line" 상자 | 선택 |
| `topics` | 주제 태그. 블로그 목록에서 눌러 거를 수 있음 | 권장 |
| `venue` | 학회·연도 (예: `"CVPR 2022"`) | 리뷰면 권장 |
| `paper` | 논문 정보 상자: `title`, `authors`, `url`, `code`, `project` | 리뷰면 권장 |
| `paper_key` | `_data/reading_path.yml` 의 `key`. 같으면 Reading path 칸이 이 글로 연결되고 진행률이 올라감 | 리뷰면 권장 |
| `builds_on` | 이 논문이 바탕으로 삼은 논문들 (reading path의 key, 없으면 그냥 이름) | 선택 |
| `read_next` | 이어서 읽을 논문들. 글 아래 Paper chain 칸에 보임 | 선택 |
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
```

## Reading path 고치기

`_data/reading_path.yml` 에서 단계(stage)와 논문(items)을 바꿉니다.
논문 하나는 `{ key, short, venue, title }` 네 칸이고, `key` 는 겹치면 안 됩니다.
리뷰 글의 `paper_key` 를 같은 값으로 쓰면 그 칸이 "Reviewed" 링크로 바뀝니다.
아직 리뷰하지 않은 첫 논문에는 "Up next" 표시가 자동으로 붙습니다.

## 잘 안 될 때

- 글이 안 보임: 파일 이름이 `YYYY-MM-DD-이름.md` 인지, `date` 가 미래가 아닌지 확인합니다.
- 사이트가 안 바뀜: GitHub 저장소의 **Actions** 탭에서 `pages build and deployment` 가 빨간색이면 눌러서 오류 줄을 봅니다. 대부분 front matter 따옴표나 수식 안 `{{` 문제입니다.
