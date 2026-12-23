---
key: liquid-glass
number: 1
title: Liquid glass welcome
date: 2026-12-22
summary: 유리 구를 밀어 올리면 버튼이 되는 웰컴 화면입니다. 같은 틀에 소재만 바꿔 다섯 개를 만들었습니다.
hint: 유리 구를 위로 끌어 올리거나 눌러 보세요. 열린 뒤 "Get started"를 누르면 처음으로 돌아갑니다.
---

<section class="band wrap">
  <h2 class="band-title">다섯 화면이<br>함께 쓰는 틀</h2>
  <dl class="facts">
    <div><dt>밀어 올리기</dt><dd>아래에 반쯤 보이는 유리 구를 위로 밀면 구가 줄어들어 "Get started" 버튼이 됩니다. 구를 누르기만 해도 열립니다.</dd></div>
    <div><dt>유리</dt><dd>뒤에 그린 장면 전체를 셰이더(픽셀마다 색을 계산하는 작은 프로그램)가 다시 읽어, 유리 안쪽은 확대하고 가장자리는 안으로 밀어 그립니다. 그림을 따로 겹쳐 흉내 내지 않고 실제로 픽셀을 옮깁니다.</dd></div>
    <div><dt>웹</dt><dd>이 페이지의 화면은 같은 앱을 브라우저용으로 내보낸 것입니다. 브라우저용 Skia에는 iOS에서 쓰는 필터가 없어서, 굴절만 displacement map 필터(그림을 다른 그림의 색만큼 밀어 그리는 필터)로 다시 만들었습니다. 그래서 iOS 앱과 달리 유리 가장자리의 색 갈라짐이 없고 유리 안쪽 윤곽이 조금 거칩니다.</dd></div>
    <div><dt>소스</dt><dd><a href="{{ site.repository_url }}">GitHub 저장소</a>의 <code>liquid-glass</code> 폴더에 있습니다.</dd></div>
  </dl>
</section>

<section class="band wrap">
  <h2 class="band-title">참고한 것</h2>
  <div class="refs">
    <p class="refs-note">읽고 참고한 저장소입니다. 두 곳 모두 코드와 그림을 가져오지는 않았습니다.</p>
    <ul class="ref-list">
      <li><a href="https://github.com/Appllama/liquid-glass-screens">Appllama/liquid-glass-screens</a><span class="tag">GPL-3.0</span><p>유리 구를 밀어 올리는 웰컴 화면의 예시입니다. 유리 셰이더 파일(<code>src/liquid-glass/glass.ts</code>)과 <code>package.json</code>을 읽고, 장면 전체를 셰이더로 다시 읽어 굴절시키는 방식을 참고했습니다.</p></li>
      <li><a href="https://github.com/Appllama/appllama-skills">Appllama/appllama-skills</a><span class="tag">MIT</span><p>앱 화면을 설계할 때 따르는 지침 모음입니다. 그 안의 앱 디자인 지침(<code>skills/appllama-app-design-skill</code>)을 읽었습니다.</p></li>
    </ul>
    <p class="refs-note">만드는 데 쓴 것입니다.</p>
    <ul class="ref-list ref-list-tight">
      <li><a href="https://github.com/wcandillon/react-native-skia">React Native Skia</a><span class="tag">MIT</span><p>그림과 셰이더</p></li>
      <li><a href="https://github.com/software-mansion/react-native-reanimated">Reanimated</a><span class="tag">MIT</span><p>움직임</p></li>
      <li><a href="https://github.com/software-mansion/react-native-gesture-handler">Gesture Handler</a><span class="tag">MIT</span><p>손가락 동작</p></li>
      <li><a href="https://github.com/expo/expo">Expo</a><span class="tag">MIT</span><p>앱 빌드와 브라우저용 내보내기</p></li>
      <li><a href="https://github.com/undercasetype/Fraunces">Fraunces</a><span class="tag">OFL-1.1</span><p>화면 속 큰 글자와 이 블로그의 제목 서체</p></li>
      <li><a href="https://github.com/orioncactus/pretendard">Pretendard</a><span class="tag">OFL-1.1</span><p>이 블로그의 본문 서체</p></li>
    </ul>
  </div>
</section>
