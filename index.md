---
layout: default
---

<p class="lab-intro">화면 하나를 정해 놓고 여러 방식으로 만들어 보는 기록입니다. 첫 주제는 유리 구를 밀어 올리면 버튼이 되는 웰컴 화면이고, 같은 틀에 소재만 바꿔 다섯 개를 만들었습니다.</p>

<p class="lab-intro">아래 다섯 개는 그림이 아니라 실제로 도는 화면입니다. 유리 구를 위로 끌어 올리거나 눌러 보세요. 열린 뒤 "Get started"를 누르면 처음으로 돌아갑니다.</p>

<ul class="lab-live">
{% for post in site.posts reversed %}
  <li>
    <iframe src="{{ '/demo/' | relative_url }}?design={{ post.demo }}&amp;embed=1" title="{{ post.title }} 화면" width="320" height="692" loading="lazy"></iframe>
    <strong>{{ post.title }}</strong>
    <span>{{ post.summary }}</span>
    <a href="{{ post.url | relative_url }}">어떻게 만들었는지 읽기</a>
  </li>
{% endfor %}
</ul>

## 다섯 화면이 함께 쓰는 틀

- **밀어 올리기**: 아래에 반쯤 보이는 유리 구를 위로 밀면 구가 줄어들어 "Get started" 버튼이 됩니다. 구를 누르기만 해도 열립니다.
- **유리**: 뒤에 그린 장면 전체를 셰이더(픽셀마다 색을 계산하는 작은 프로그램)가 다시 읽어, 유리 안쪽은 확대하고 가장자리는 안으로 밀어 그립니다. 그림을 따로 겹쳐 흉내 내지 않고 실제로 픽셀을 옮깁니다.
- **웹**: 이 페이지의 화면은 같은 앱을 브라우저용으로 내보낸 것입니다. 브라우저용 Skia에는 iOS에서 쓰는 필터가 없어서, 굴절만 displacement map 필터(그림을 다른 그림의 색만큼 밀어 그리는 필터)로 다시 만들었습니다. 그래서 iOS 앱과 달리 유리 가장자리의 색 갈라짐이 없고 유리 안쪽 윤곽이 조금 거칩니다.

소스는 [GitHub 저장소](https://github.com/yuhaeun-la/ui-lab)의 `liquid-glass` 폴더에 있습니다.

## 참고한 것

읽고 참고한 저장소입니다. 두 곳 모두 코드와 그림을 가져오지는 않았습니다.

- [Appllama/liquid-glass-screens](https://github.com/Appllama/liquid-glass-screens) (GPL-3.0): 유리 구를 밀어 올리는 웰컴 화면의 예시입니다. 유리 셰이더 파일(`src/liquid-glass/glass.ts`)과 `package.json`을 읽고, 장면 전체를 셰이더로 다시 읽어 굴절시키는 방식을 참고했습니다.
- [Appllama/appllama-skills](https://github.com/Appllama/appllama-skills) (MIT): 앱 화면을 설계할 때 따르는 지침 모음입니다. 그 안의 앱 디자인 지침(`skills/appllama-app-design-skill`)을 읽었습니다.

만드는 데 쓴 것입니다.

- [React Native Skia](https://github.com/wcandillon/react-native-skia) (MIT): 그림과 셰이더
- [Reanimated](https://github.com/software-mansion/react-native-reanimated) (MIT): 움직임
- [Gesture Handler](https://github.com/software-mansion/react-native-gesture-handler) (MIT): 손가락 동작
- [Expo](https://github.com/expo/expo) (MIT): 앱 빌드와 브라우저용 내보내기
- [Fraunces](https://github.com/undercasetype/Fraunces) (OFL-1.1): 큰 글자와 문구의 서체
