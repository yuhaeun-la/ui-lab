/* 실험 목록. 서랍 하나가 항목 하나다. 번호(no)가 큰 것이 위에 나온다. 넣는 규칙은 LAB.md 를 따른다 */
window.LAB=[
{no:4,key:'fps',title:'12 fps',sub:'Smooth motion, choppy shapes',date:'2026-12-23',bg:'#070707',band:120,
 what:'Cut-paper posters you can drag. The cards glide at 60, the scissors only cut at 12.',
 why:'Low frame rate usually reads as a bug. Kept to the outline only, it reads as handmade.',
 how:'Position follows the pointer every frame. The outline is re-cut on a slower clock, and a thin line stays where each card stood at the last cut.',
 fix:'At 60 the edges turn to jelly, maybe too soft.',
 ref:{title:'Low-FPS Drag Carousel',by:'Eduard Bodak',url:'https://x.com/eduardbodak/status/2130970294743445794',via:'https://recent.design/i/1ilbdh7-low-fps-drag-carousel'}},
{no:3,key:'rub',title:'Rub out',sub:'Clear text by rubbing it away',date:'2026-12-23',bg:'#d3dee8',band:140,
 what:'Pencil lettering you rub out with a pink eraser.',
 why:'Rubbing takes effort, so nothing gets cleared by accident.',
 how:'One pass only fades it, so you go over it again. Crumbs pile up until the drafting brush sweeps them off and the pencil writes the next line.',
 fix:'The demo loop is long, about 16 seconds. The brush only sweeps left to right.',
 ref:{title:'Eraser and Broom Clear',by:'Vaibhav Aggarwal',url:'https://x.com/vaibhavdotcv/status/2134244934077292740',via:'https://recent.design/i/dgbcars-eraser-and-broom-clear'}},
{no:2,key:'zip',title:'Zip to confirm',sub:'Slide to confirm, as a zipper',date:'2026-12-23',bg:'#e04a24',band:120,
 what:'A pocket zipper you pull shut to confirm.',
 why:'You know what the handle will do before you read the label.',
 how:'Every tooth is drawn on its own and meshes behind the slider, while the cloth gapes open ahead of it. The pull tab is a pendulum, so it trails when you drag and swings when you stop.',
 fix:'The stitched "Confirmed" sits above the strip, so you only see it with the drawer open.',
 ref:{title:'Swipe Button Interactions',by:'Adi.',url:'https://x.com/RaotoleAditya/status/2132816431041626446',via:'https://recent.design/i/vtyp8xl-swipe-button-interactions'}},
{no:1,key:'liquid-glass',title:'Liquid glass',sub:'Push-open welcome screen',date:'2026-12-22',
 lead:['Push the glass orb up and it becomes a button.','Same gesture, five different things inside.'],
 screens:[
  {name:'Sand',img:'assets/lab/sand/open.jpg',src:'demo/?design=pebbles&embed=1&scheme=light',what:'Pebbles piled in the orb fly out to their spots.',how:'Each pebble has its own spring stiffness, so they move out of step. All 14 come from one sprite sheet. Only position and tilt change.',fix:'Pebbles cross the big type on their way.'},
  {name:'Type',img:'assets/lab/type/open.jpg',src:'demo/?design=type&embed=1&scheme=light',what:'Letters instead of pebbles. Scattered at first, then they land on the guidelines.',how:'Each glyph is measured for width and height to find its spot. Same springs as Sand. The grid paper is a shader.',fix:'Feels empty around the type and the button.'},
  {name:'Koi pond',img:'assets/lab/koi/open.jpg',src:'demo/?design=pond&embed=1&scheme=light',what:'Something that never stops moving. Seven koi.',how:'One image, cut into 16 strips along the spine so the body can bend. The tail swings the most.',fix:'Type is harder to read when a koi swims behind it.'},
  {name:'Jelly',img:'assets/lab/jelly/open.jpg',src:'demo/?design=jelly&embed=1&scheme=light',what:'Soft glass. It keeps wobbling after you let go.',how:'Drag speed stretches width and height in opposite directions. Thicker in the middle, so redder there.',fix:'The fruit looks placed on top of the jelly, not inside it.'},
  {name:'Dew',img:'assets/lab/dew/open.jpg',src:'demo/?design=greenhouse&embed=1&scheme=light',what:'More than one piece of glass. 14 small drops merge into the orb when they touch.',how:'Orb and drops are computed in one shader and blended together. Each drop shows the background upside down.',fix:'The big orb is hard to notice.'}],
 notes:[
  {h:'Glass',p:['A shader re-reads the whole scene behind it, magnifies the middle and pulls the edges inward.']},
  {h:'iOS and web',p:['Built as an iOS app. The web port loses the color fringe on the glass edge, and the inner outline is a bit rougher.']},
  {h:'Code',p:['<a href="https://github.com/yuhaeun-la/yuhaeun-la.github.io/tree/main/liquid-glass">liquid-glass</a>','Reference <a href="https://github.com/Appllama/liquid-glass-screens">liquid-glass-screens</a>, <a href="https://github.com/Appllama/appllama-skills">appllama-skills</a><br>Built with <a href="https://github.com/wcandillon/react-native-skia">React Native Skia</a>, <a href="https://github.com/software-mansion/react-native-reanimated">Reanimated</a>, <a href="https://github.com/software-mansion/react-native-gesture-handler">Gesture Handler</a>, <a href="https://github.com/expo/expo">Expo</a>']}]}
];
