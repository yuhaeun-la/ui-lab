---
layout: default
---

<p class="lab-intro">화면 하나를 정해 놓고 여러 방식으로 만들어 보는 기록입니다. 첫 주제는 유리 구를 밀어 올리면 버튼이 되는 웰컴 화면이고, 같은 틀에 소재만 바꿔 다섯 개를 만들었습니다.</p>

<p class="lab-intro">글마다 직접 만져 볼 수 있는 화면이 들어 있습니다. <a href="{{ '/demo/' | relative_url }}">다섯 화면을 한 번에 열어 보기</a></p>

<ul class="lab-grid">
{% for post in site.posts reversed %}
  <li>
    <a href="{{ post.url | relative_url }}">
      <img src="{{ post.thumb | relative_url }}" alt="{{ post.title }} 화면">
      <strong>{{ post.title }}</strong>
      <span>{{ post.summary }}</span>
    </a>
  </li>
{% endfor %}
</ul>

## 다섯 화면이 함께 쓰는 틀

- **밀어 올리기**: 아래에 반쯤 보이는 유리 구를 위로 밀면 구가 줄어들어 "Get started" 버튼이 됩니다. 구를 누르기만 해도 열립니다.
- **유리**: 뒤에 그린 장면 전체를 셰이더(픽셀마다 색을 계산하는 작은 프로그램)가 다시 읽어, 유리 안쪽은 확대하고 가장자리는 안으로 밀어 그립니다. 그림을 따로 겹쳐 흉내 내지 않고 실제로 픽셀을 옮깁니다.
- **웹**: 블로그에 넣은 화면은 같은 앱을 브라우저용으로 내보낸 것입니다. 브라우저용 Skia에는 iOS에서 쓰는 필터가 없어서, 굴절만 displacement map 필터(그림을 다른 그림의 색만큼 밀어 그리는 필터)로 다시 만들었습니다.
- **만든 도구**: Expo, React Native Skia(그림), Reanimated(움직임), Gesture Handler(손가락 동작).

소스는 [GitHub 저장소](https://github.com/yuhaeun-la/ui-lab)의 `liquid-glass` 폴더에 있습니다.
