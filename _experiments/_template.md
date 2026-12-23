---
# 새 실험을 올릴 때 이 파일을 복사해 이름을 바꾼다(예: 02-card-flip.md). 밑줄로 시작하는 이 파일은 사이트에 나오지 않는다.
key: card-flip            # 영문 소문자와 하이픈. 딸린 글이 이 값을 가리킨다
number: 2                     # 실험 번호. 클수록 첫 화면 위쪽에 나온다
title: Card flip          # 큰 제목
date: 2026-12-30
summary: 한두 문장으로 무엇을 해 봤는지 적는다.
hint: 화면을 어떻게 만져 보면 되는지 한 문장으로 적는다. 없으면 이 줄을 지운다.
# 화면이 하나나 둘뿐이라 글을 따로 쓰지 않을 때는 여기에 바로 적는다.
# src(끼워 넣을 페이지), video(영상 파일), image(그림 파일) 가운데 하나를 준다.
demos:
  - title: Flip
    summary: 카드를 누르면 뒤집힌다.
    src: /demos/card-flip/        # 이 저장소의 demos/card-flip/index.html
  - title: Stack
    summary: 카드 여러 장이 겹쳐 있다.
    video: /assets/lab/card-flip/stack.mp4
---

여기에 실험을 설명하는 글을 쓴다. 무엇을 해 봤는지, 어떻게 만들었는지, 아직 남은 것.
