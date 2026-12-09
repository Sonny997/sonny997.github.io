---
title: "학교 GPU 클러스터 Seraph 사용법"
date: 2026-12-09 23:50:00 +0900
kind: tools
short: "Seraph 사용법"
topics: ["Server", "Slurm", "Linux"]
summary: "VS Code로 접속하는 법부터 파일 옮기기, 노드마다 데이터셋 두는 규칙, srun·sbatch로 GPU 잡기, 작업 확인과 주의사항까지 한 번에 정리했다."
tldr: "작업은 /data/(내 계정) 에서, 데이터셋은 노드를 잡은 뒤 그 노드의 /local_datasets 에 풀어서, GPU는 srun 이나 sbatch 로 잡아서 쓴다."
---

학교 GPU 클러스터 **Seraph**를 처음 쓰는 사람을 위한 정리다.
주소와 계정은 가려 두었다. `<id>`는 내 Seraph 계정, `<Seraph 주소>`와 `<연구실 서버 주소>`는 안내받은 주소로 바꿔서 쓴다.

> 한 번에 기억할 세 가지
> 1. 작업 폴더는 `/data/<id>` 하나만 쓴다. `/home/<id>`는 쓰지 않는다.
> 2. 데이터셋은 노드를 잡은 뒤, 그 노드의 `/local_datasets`에 압축을 풀어서 쓴다.
> 3. 데이터 이동이나 수정 같은 작업은 노드를 잡고 한다. master node에서는 다른 일을 하지 않는다.
{: .key}

## 1. 접속하기

VS Code의 Remote - SSH로 들어간다.

1. VS Code 왼쪽 아래의 `><` 버튼을 누른다.
2. 접속할 호스트(`<Seraph 주소>`)를 고른다. 처음이라면 **Connect to Host → Add New SSH Host**에 `ssh <id>@<Seraph 주소>`를 넣는다.
3. 비밀번호를 입력한다.
4. 작업할 폴더로 이동한다.

### 꼭 지킬 경로 규칙

| 경로 | 뜻 | 쓰는가 |
| --- | --- | --- |
| `/data/<id>` | 내 작업 폴더. NAS라서 모든 노드에서 보인다 | 여기만 쓴다 |
| `/home/<id>` | 홈 폴더 | 쓰지 않는다 |

## 2. 파일 옮기기

**Seraph → 연구실 서버**

```bash
rsync -avz [보낼 파일 경로] <id>@<연구실 서버 주소>:[받을 경로]
# 예
rsync -avz /data/<id>/data.py <id>@<연구실 서버 주소>:/data/<id>/folder/
```

**연구실 서버 → Seraph**

```bash
rsync -avz [보낼 파일 경로] <id>@<Seraph 주소>:[받을 경로]
# 예
rsync -avz /data/<id>/data.py <id>@<Seraph 주소>:/data/<id>/folder/
```

**내 PC → Seraph 또는 연구실 서버**

```bash
scp [보낼 파일 경로] <id>@<Seraph 주소>:[받을 경로]
scp [보낼 파일 경로] <id>@<연구실 서버 주소>:[받을 경로]
```

## 3. 데이터셋 두는 법

데이터셋은 두 곳을 거친다. 이 규칙을 모르면 "분명 옮겼는데 파일이 없다"는 오류를 만난다.

| 경로 | 무엇 | NAS인가 |
| --- | --- | --- |
| `/data/datasets/` | 압축(`tar`, `tar.gz`, `zip` 등)된 데이터셋을 보관하는 곳 | NAS (모든 노드에서 보임) |
| `/local_datasets/` | 노드(GPU 서버)마다 따로 있는 저장소. 코드가 실제로 데이터를 읽는 곳 | NAS 아님 (그 노드에만 있음) |

순서는 이렇다.

1. 압축된 데이터셋을 `/data/datasets/`에 둔다.
2. `srun`으로 내가 쓸 노드를 잡는다 (아래 4절).
3. 그 노드 안에서 `/local_datasets/`로 압축을 푼다.

   ```bash
   tar -xzf /data/datasets/<데이터셋>.tar.gz -C /local_datasets/
   ```

4. 코드는 `/local_datasets/` 경로에서 데이터를 읽게 한다.

> 노드끼리는 `/local_datasets`가 공유되지 않는다. 노드 A와 B에 데이터를 풀어 두었다면 A, B에서는 코드가 돌지만, 다른 노드에서 돌리면 데이터가 없어서 오류가 난다. 작업을 돌릴 노드마다 따로 풀어 둬야 한다.
{: .warn}

## 4. GPU 잡기

### 비어 있는 노드 확인

```bash
slurm-gres-viz -i
```

학교 안내 문서 기준으로 `[#]`는 비어 있는 노드, `[-]`는 사용 가능한 노드다.

### srun: 노드에 들어가서 직접 명령을 친다

데이터셋을 풀거나, 코드를 짧게 시험해 볼 때 쓴다. 터미널을 닫으면 끝난다.

```bash
srun --gres=gpu:1 --cpus-per-gpu=8 --mem-per-gpu=29G -p debug_grad -w <노드 이름> --pty $SHELL
```

### sbatch: 스크립트를 제출해 두면 알아서 돈다

오래 걸리는 학습은 이쪽으로 돌린다. 아래 내용을 `run.sh`로 저장하고 `sbatch run.sh`로 제출한다.

```bash
#!/usr/bin/bash
#SBATCH -J jobname              # 작업 이름
#SBATCH --gres=gpu:1            # GPU 1장
#SBATCH --cpus-per-gpu=8        # GPU 한 장당 CPU 8개
#SBATCH --mem-per-gpu=29G       # GPU 한 장당 메모리 29GB
#SBATCH -p batch_grad           # 파티션
#SBATCH -w <노드 이름>          # 노드 지정 (데이터셋을 풀어 둔 노드)
#SBATCH -t 2-0                  # 최대 시간: 2일
#SBATCH -o logs/slurm-%A.out    # 로그 파일 (%A 자리에 job ID가 들어감)

python train.py
```

`logs/` 폴더는 제출 전에 `mkdir -p logs`로 만들어 둔다. 폴더가 없으면 로그가 남지 않는다.

## 5. 작업 확인하기

| 하고 싶은 것 | 명령어 |
| --- | --- |
| 내 작업 목록 보기 | `squeue -u <id>` |
| 작업이 어느 노드에서 도는지 보기 | `scontrol show job <job ID>` |
| 돌고 있는 작업의 노드에 들어가 보기 | `srun --jobid=<job ID> --pty bash` |
| 작업 끝내기 | `scancel <job ID>` |
| 내 할당량 보기 | `show-qos` |

돌고 있는 작업의 노드에 들어갈 때 명령이 멈춘 채 반응이 없으면 `--overlap`을 붙여 본다 (`srun --jobid=<job ID> --overlap --pty bash`). 들어가서 `nvidia-smi`로 GPU가 실제로 쓰이는지 확인할 수 있다.

## 6. 주의사항

- **master node에서는 다른 일을 하지 않는다.** 데이터 이동, 압축 풀기, 수정 같은 작업은 노드를 잡고 그 안에서 한다.
- **`sudo`는 쓰지 않는다.**
- `/home/<id>`가 아니라 `/data/<id>`에서 작업한다.
