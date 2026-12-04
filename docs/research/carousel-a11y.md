# カルーセルのアクセシビリティ：APG と WCAG が求めること

Issue #19 の調査結果。トップ（`src/pages/index.astro`）と Works 一覧（`src/pages/works/index.astro`）の注目作品カルーセルについて、WAI-ARIA Authoring Practices Guide（APG）、WCAG 2.2、WAI-ARIA 1.2、Embla Carousel の一次資料が何を求めているかをまとめる。このサイトでどうするかは決めず、事実と、各ページの今の実装がそれに合っているかだけを書く。

調べた日は 2026-12-04。引用符で囲んだ英文は、W3C の各ページと Embla の公式資料の HTML から取り出した原文そのままである（Embla の資料の "recieves" の綴りも原文どおり）。

## 資料

| 略称 | 資料 | 種類 |
| --- | --- | --- |
| APG パターン | [Carousel (Slide Show or Image Rotator) Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/carousel/) | W3C WAI の実装ガイド（非規範） |
| APG 例 1 | [Auto-Rotating Image Carousel with Buttons for Slide Control](https://www.w3.org/WAI/ARIA/apg/patterns/carousel/examples/carousel-1-prev-next/) | 同上の実装例 |
| APG 例 2 | [Auto-Rotating Image Carousel with Tabs for Slide Control](https://www.w3.org/WAI/ARIA/apg/patterns/carousel/examples/carousel-2-tablist/) | 同上の実装例 |
| APG 例 1 のソース | [carousel-prev-next.js](https://www.w3.org/WAI/content-assets/wai-aria-practices/patterns/carousel/examples/js/carousel-prev-next.js)、[carousel-prev-next.css](https://www.w3.org/WAI/content-assets/wai-aria-practices/patterns/carousel/examples/css/carousel-prev-next.css) | 例 1 のページが読み込むスクリプトと CSS |
| APG ランドマーク | [Landmark Regions](https://www.w3.org/WAI/ARIA/apg/practices/landmark-regions/) | APG の解説 |
| APG キーボード | [Developing a Keyboard Interface](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/) | APG の解説 |
| WCAG 2.2.2 | [Understanding SC 2.2.2 Pause, Stop, Hide](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html) | 達成基準（レベル A）と解説 |
| WCAG 2.1.1 | [Understanding SC 2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) | 達成基準（レベル A）と解説 |
| WCAG 2.3.3 | [Understanding SC 2.3.3 Animation from Interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html) | 達成基準（レベル AAA）と解説 |
| ARIA 1.2 | [WAI-ARIA 1.2](https://www.w3.org/TR/wai-aria-1.2/)（`aria-roledescription`、`region`、`aria-current` の定義） | W3C 勧告（規範） |
| WAI チュートリアル | [Carousels Tutorial](https://www.w3.org/WAI/tutorials/carousels/) | W3C WAI のチュートリアル。最終更新は 2017-04-13 で、APG とは書き方が一部違う |
| Embla v8 | [Embla Carousel v8 docs](https://www.embla-carousel.com/docs/v8)、npm の `embla-carousel@8.6.0` と `embla-carousel-autoplay@8.6.0` のソース | ライブラリの公式資料 |
| Embla v9 | [Accessibility plugin](https://www.embla-carousel.com/docs/plugins/accessibility) | v9（RC）の公式資料 |

規範として守る義務があるのは WCAG の達成基準と ARIA の MUST だけである。APG は「こう作ると支援技術で使いやすい」という推奨で、WCAG 適合の条件ではない。

## 前提：APG のカルーセルの構成

APG は、カルーセルが備えるべき操作として次を挙げている（APG パターン）。

- 前後のスライドを出すボタン（"Buttons for displaying the previous and next slides."）。
- 特定のスライドを選ぶ操作（任意。"Optionally, a control, or group of controls, for choosing a specific slide to display."）。
- 自動で回る場合は、さらに次の 3 つ。
  - 回転を止める・再開するボタン。
  - キーボードのフォーカスが入ったら止まり、利用者が明示的に求めるまで再開しない（"It does not restart unless the user explicitly requests it to do so."）。
  - マウスが乗っている間は止まる。

そのうえで、構成を 3 種類に分けている。

- Basic：回転・前・次のボタンだけで、スライドを選ぶ操作がない。
- Tabbed：Basic に、tabs パターンで作ったスライド選択（タブ移動は 1 回）を足す。
- Grouped：Basic に、ボタンの集まりで作ったスライド選択を足す。ボタンの数だけタブ移動が増えるため、APG は "this style is the least friendly for keyboard users" としている。

両ページとも前後ボタンはない。トップのインジケーターはボタンの集まりなので Grouped の選択部分に近く、Works のインジケーターは操作できない飾りである。

## 1. コンテナとスライドの role・ラベル

### 指針

- コンテナは `region` か `group` のどちらか。どちらが適切かはページの情報設計によるとし、ランドマークにするかは Landmark Regions の解説で判断するよう案内している（APG パターン："has either role region or role group"、"The most appropriate role for the carousel container depends on the information architecture of the page."）。
- APG のコンテナは、スライドだけでなく操作部品も含む要素である（"A carousel container element that encompasses all components of the carousel, including both carousel controls and slides"）。
- コンテナには `aria-roledescription="carousel"` を付ける。値はページの言語に合わせる（APG の両例とも "should be localized by the author" としている）。
- ラベルは、見えるラベルがあれば `aria-labelledby` で参照し、なければ `aria-label` を使う。役割の説明が「carousel」なので、ラベルに「carousel」という語は入れない（APG パターン）。
- `region` を使う場合は、ラベルが必須（ARIA 1.2："Authors MUST give each element with role region a brief label"）。ARIA 1.2 は `region` を、他のランドマーク（`main`、`navigation` など）で表せない内容に限るよう求めている（SHOULD）。APG ランドマークは、`<section>` に名前を付けると `region` ランドマークになると説明している。
- 各スライドは `role="group"` と `aria-roledescription="slide"` を持ち、`aria-labelledby` か `aria-label` で名前を付ける。内容を表す固有の名前がなければ、位置と総数（例："3 of 10"）でもよい。ラベルに「slide」という語は入れない（APG パターン）。
- Tabbed の場合だけは、スライドが `role="tabpanel"` になり、`aria-roledescription` を付けない（APG パターン）。ただし APG 例 2 の実装は tabpanel にも `aria-roledescription="slide"` を付けており、パターンの本文と例が食い違っている。
- ARIA 1.2 は `aria-roledescription` の使いどころを、`group` や `region` のような非対話のコンテナの目的を補うことなどに限るよう求めている（SHOULD）。また、有効な role を持つ要素に付け、空にしないこと（SHOULD）を挙げている。

### トップ

- コンテナは `role="region"`、`aria-roledescription="カルーセル"`、`aria-label="注目作品"`。
  - role の選び方、日本語の役割説明、ラベルに「カルーセル」を含まない点は APG と合っている。
  - インジケーターの `role="group"` はコンテナの外（兄弟要素）にある。APG はコンテナが操作部品も含むとしているので、この点は APG の構成と違う。
  - コンテナは `<section aria-labelledby="works-title">`（名前付きなので `region` ランドマーク）の中にあり、`region` の中に `region` が入れ子になっている。APG ランドマークは親子関係を表すための入れ子を認めているが（"Landmark roles can be nested to identify parent/child relationships of the information being presented."）、`region` を使うかどうかはページ構成で判断するよう求めている。
  - 見出し「WORKS」は見えるラベルだが、コンテナは `aria-labelledby` ではなく `aria-label` を使っている。ラベルの文言は見出しと違う（「注目作品」）。
- スライド（`HomeWorkCard.astro`）は `<article aria-label="1 / 4">`。
  - `role="group"` も `aria-roledescription="slide"` もない。暗黙の role は `article` である。APG のスライドの指定とは合っていない。
  - 位置と総数をラベルにするのは APG が認める代替だが、各スライドには作品名という固有の名前（`<h3>`）がある。APG は固有の名前があればそれを使い、なければ位置と総数を使うとしている。

### Works 一覧

- コンテナは `role="group"`、`aria-roledescription="カルーセル"`、`aria-label="注目作品"`。
  - `group` は APG が認める選択肢で、ランドマークにはならない。役割説明とラベルの付け方は APG と合っている。
  - インジケーターはコンテナの外にあるが、`aria-hidden="true"` なので支援技術からは見えない。
  - 見出し「FEATURED」があるが `aria-labelledby` ではなく `aria-label` を使っている点はトップと同じ。
- スライド（`FeaturedWorkCard.astro`）は `<article aria-label="1 / 4">` で、トップと同じく `role="group"` と `aria-roledescription="slide"` がない。

### 両ページ共通：見えていないスライドの扱い

APG パターンは、見えていないスライドを画面外に動かすだけで隠すと、スクリーンリーダーで混乱するとしている（"the screen reader experience can be confusing and disorienting if slides that are not visible on screen are incorrectly hidden, e.g., displayed off-screen."）。APG 例 1 の CSS は、表示中以外のスライドを `display: none` にしている（`.carousel .carousel-item { display: none; }` と `.carousel .carousel-item.active { display: block; }`）。

Embla 8.6.0 はコンテナを `transform` で動かすだけで、`aria-hidden`、`inert`、`tabindex` などの属性を一切付けない（npm パッケージのソースに `setAttribute` も `aria-` もないことを確認した）。両ページとも、画面外のスライドは支援技術から読めてリンクにもタブで移動できる状態である。

## 2. インジケーター（スライドを選ぶ操作）

### 指針

- スライドを選ぶ操作は任意である（APG パターン："Optionally"）。
- 設けるなら、APG が示す形は 2 つ。
  - Tabbed：`tablist`（`aria-label` で目的を示す。例 "Choose slide to display."）の中に `tab` を置く。各 tab の名前は対応するスライドの名前か番号。状態は tabs パターンに従い、APG 例 2 では表示中の tab に `aria-selected="true"` を付け、ほかの tab は `tabindex="-1"` にする（roving tabindex）。
  - Grouped：`role="group"`（`aria-label` で目的を示す）の中に、ネイティブの `<button>` を並べる。各ボタンの名前は対応するスライドの名前と一致させる。表示中のスライドのボタンには `aria-disabled="true"` を付ける。`disabled` 属性ではなく `aria-disabled` にするのは、スクリーンリーダーの利用者がタブ移動でそのボタンに届くようにするためである（APG パターン）。
- ARIA 1.2 は `aria-current` を、集合の中で見た目上「現在の項目」とされている要素に付ける属性と定義している。集合の中で 1 つだけに付けるよう求め（SHOULD）、`tablist` のように `aria-selected` が同じ意味を持つウィジェットでは代わりに使わないよう求めている（SHOULD NOT）。
- 見るだけの飾りのインジケーターに `aria-hidden` を付けてよいかについて、APG と WCAG には直接の記述がない。WAI チュートリアル（2017）は、各スライドのボタンを並べ、現在の項目を見た目と視覚的に隠したテキストの両方で示す形を例にしている。

### トップ

- `role="group"` と `aria-label="表示する注目作品を選択"` の中に `<button type="button">` を並べている。Grouped の構成と合っている。
- 各ボタンの名前は「1件目、〇〇を表示」。スライドの名前（`1 / 4`）とは一致しない。APG はボタンの名前をスライドの名前と一致させるとしている。
- 現在のスライドは `aria-current="true"` で示している。APG の Grouped は `aria-disabled="true"` を使うとしているので、APG の指定とは違う。ARIA 1.2 の `aria-current` の定義（見た目上の現在の項目を、集合の中で 1 つだけ示す）には沿っている。
- グリッドの幅（`sm` 以上）では CSS で非表示になる。

### Works 一覧

- `<div class="carousel-indicators" aria-hidden="true">` の中に `<span>` を並べ、現在のスライドは `data-active` 属性と見た目だけで示している。クリックなどの操作はできない。
- 操作がないので、APG の Tabbed・Grouped のどちらにも当たらない。スライド選択そのものが任意なので、APG の必須項目から外れるわけではない。
- その結果、スクリーンリーダーの利用者には「今どのスライドが表示されているか」を知る手段がない（スライドはすべて読める状態で、表示中かどうかを示す属性はない）。これを直接扱う記述は APG・WCAG のどちらにもない。

## 3. キーボード操作

### 指針

- APG パターンのキーボード操作は次のとおり。
  - Tab と Shift + Tab で、カルーセル内の対話要素をページのタブ順どおりに移動する。Tab を独自に処理する必要はない。
  - ボタンは button パターンのキー操作（Enter・Space）に従う。回転・前・次のボタンを押してもフォーカスは動かさない。
  - 回転のボタンがあるなら、カルーセル内で最初のタブ移動先にする。
  - スライドの選択に tab を使うなら、tabs パターンのキー操作に従う。
- ←/→ キーは、Tabbed の場合に tablist の中で使うだけである。APG 例 2 では、→ で次の tab にフォーカスを移し、同時にそのスライドを表示する（Home・End で先頭・末尾）。Basic と Grouped には ←/→ の指定がなく、APG 例 1 のスクリプトにも `keydown` の処理はない。
- コンテナ自体に `tabindex="0"` を付けるかについて、APG パターンにも例にも記述はない。APG 例 1・例 2 ともコンテナは `<section>` で、フォーカスを受けるのは中のボタン・tab・リンクだけである。APG キーボードは、Tab で部品から部品へ移り、複数の要素を持つ部品の中は主に矢印キーで移ると説明している。
- WCAG 2.1.1（レベル A）は、すべての機能をキーボードで操作できることを求める。特定のキー（←/→ など）は指定していない。WAI チュートリアルは、スライドの移動を含むすべての機能をキーボードで操作できることを求めている。

### トップ

- コンテナに `tabindex="0"` を付け、コンテナの `keydown` で ←/→ を受けて `preventDefault()` し、`scrollPrev`・`scrollNext` を呼ぶ。APG に指定のない独自の操作で、APG と矛盾はしないが APG の形でもない。
- `keydown` は親に伝わるので、コンテナ自体だけでなく、スライド内のリンクにフォーカスがあるときも ←/→ でスライドが動く。
- インジケーターのボタン（Enter・Space）でスライドを選べる。押してもフォーカスは動かない。
- Embla の `watchFocus`（v8 の既定は `true`）により、Tab でスライド内のリンクにフォーカスが移ると、そのスライドまで瞬時に移動する。8.6.0 のソースでは、Tab キーが押されてから 10 ミリ秒以内の `focus` だけを対象にしている。
- キーボードだけでスライドの移動ができるので、WCAG 2.1.1 の求める「キーボードで操作できる」は満たしているように見える。

### Works 一覧

- コンテナに `tabindex="0"` を付けているが、`keydown` の処理はない。フォーカスしても何も操作できない。
- 前後ボタンも操作できるインジケーターもない。キーボードで別のスライドに移る方法は、Tab でスライド内のリンクに移り、`watchFocus` で表示を追わせることだけである。
- APG が必要とする前後ボタンはない。

### 補足：JavaScript が動く前

両ページとも、Embla の初期化前（`data-carousel-ready` が付く前）はコンテナが `overflow-x: auto` と scroll-snap の横スクロール領域になっている。初期化後は `overflow: hidden` になる。初期化前に `tabindex="0"` でコンテナにフォーカスし、矢印キーでスクロールできるかどうかはブラウザーで試していない（推測であり、資料の裏付けもない）。

## 4. 自動再生

### 指針

- WCAG 2.2.2（レベル A）
  - 自動で始まり、他の内容と並んで表示される auto-updating な情報には、利用者が一時停止・停止・非表示にするか、更新の頻度を変える仕組みが必要である（本質的な場合を除く）。
  - 解説は auto-updating の例として "auto-advancing presentations and messages" を挙げている。auto-updating には 5 秒の例外がない（"there is no five second exception for auto-updating"）。
  - 解説（Intent）は、フォーカスがある間だけ止まり、外れるとすぐ再開するものを「一時停止の仕組み」とみなさないとしている。達成基準の本文ではなく解説の記述である（"Having an animation stop only so long as a user has focus on it (where it restarts as soon as the user moves the focus away) would not be considered a "mechanism for the user to pause""）。ホバーについて同じ形の記述はない。
  - フォーカスやホバーのような間接的な操作で始まる動きも「自動で始まる」に含まれる（"or when it starts as a result of an indirect interaction (such as focusing/hovering over an element, or scrolling an element into view)"）。
  - 「仕組み」はコンテンツ自身が用意してもよく、プラットフォームやユーザーエージェント（支援技術を含む）に頼ってもよい（用語集："The mechanism may be explicitly provided in the content, or may be relied upon to be provided by either the platform or by user agents, including assistive technologies."）。OS の「視差効果を減らす」設定がこの「仕組み」に当たるかどうかは、解説に書かれていない。
  - 達成方法として、ページ内に止める操作を置く（G186）、一時停止と再開ができるようにする（G4）などが挙がっている。
- APG パターン
  - 自動で回るなら、止める・再開するボタンが必要。キーボードのフォーカスもマウスも動かさないモードの支援技術（スクリーンリーダーの仮想カーソルなど）のために特に重要としている（"This is particularly important for supporting assistive technologies operating in a mode that does not move either keyboard focus or the mouse."）。
  - フォーカスがカルーセル内の要素に入ったら止まり、回転のボタンが押されるまで再開しない（"It does not resume unless the user activates the rotation control."）。
  - マウスが乗っている間は止まる。
  - 回転のボタンの名前は、押したときの動作に合わせて「Stop slide rotation」「Start slide rotation」のように切り替える。`aria-pressed` は付けない。
  - 任意で、スライドを包む要素に `aria-atomic="false"` を付け、自動で回っている間は `aria-live="off"`、回っていない間は `aria-live="polite"` にする。
- APG の例（パターン本文との違いに注意）
  - 両例とも、OS で視差効果を減らす設定がされていれば、自動回転を止めた状態で始める（"If operating system preferences have been set for reduced motion or disabling animations, the auto-rotation is initially paused."）。この扱いはパターン本文にはなく、例にだけある。
  - 例 1 は、フォーカスが外れると再開する（"Automatic rotation resumes when keyboard focus moves out of the carousel content unless another condition, such as mouse hover, that prevents rotation has been triggered."）。パターン本文の「回転のボタンが押されるまで再開しない」と食い違っている。
  - 例 2 は、パターン本文どおり再開しない（"Automatic rotation only resumes if the user explicitly activates the Play button."）。
  - 両例とも、マウスが離れると再開する。利用者が回転のボタンで再開させた後は、フォーカスやホバーでは止まらない。
  - 例 1 のスクリプトは、フォーカスが入ると `aria-live` を `polite` に、出ると（自動回転が有効なら）`off` に切り替えている（`handleFocusIn`・`handleFocusOut`）。
- WCAG 2.3.3（レベル AAA）は、利用者の操作で起きる動きのアニメーションを無効にできることを求める。自動で始まる動きは 2.2.2 の対象としている。達成方法として、CSS の `prefers-reduced-motion`（C39）や、それを JavaScript で読む方法（SCR40）を挙げている。
- WAI チュートリアル（2017）は、一時停止と再開のボタンを置くこと、マウスが乗ったときとフォーカスが入ったときに止めることを求めている。サンプルコードでは、マウスが離れたときとフォーカスが外れたときに再開している。`prefers-reduced-motion` には触れていない。

### トップ

自動再生はない。2.2.2 と APG の自動回転の項目は当てはまらない。

Embla の `breakpoints` で、`prefers-reduced-motion: reduce` のときは移動のアニメーションの時間を 0 にしている。インジケーターの CSS トランジションも同じ条件で外している。Embla v8 の公式資料も、この `breakpoints` の書き方を `prefers-reduced-motion` に合わせる方法として案内している。

### Works 一覧

`embla-carousel-autoplay` を `delay: 5000`、`playOnInit: !prefersReducedMotion`、`stopOnFocusIn: true`、`stopOnInteraction: false`、`stopOnMouseEnter: true` で使い、`lg`（960px）以上では無効にしている。8.6.0 のソースを読むと、実際の動きは次のとおりである。

- 一時停止・再生のボタンはない。WCAG 2.2.2 の達成方法 G186・G4 にあたる操作はページ内にない。APG の「止める・再開するボタン」もない。
- フォーカスでは止まるが、外れると再開する。`stopOnInteraction: false` のとき、プラグインは Embla のコンテナ要素（`.featured-list`）の `focusout` で再生を始める。2.2.2 の解説が「仕組み」とみなさない形に当たる。APG パターンの「回転のボタンが押されるまで再開しない」とも違う。
- フォーカスで止まる条件は狭い。止める処理は Embla の `slideFocusStart` イベントで動き、このイベントは、スライドかその中の要素が、Tab キーが押されてから 10 ミリ秒以内にフォーカスを受けたときだけ発生する。そのため次の場合は止まらない。
  - `tabindex="0"` のコンテナ（`.featured-carousel`）自体にフォーカスしたとき（スライドではないため）。
  - クリックやスクリプト、Tab 以外の方法でスライド内にフォーカスが移ったとき。
- マウスが乗ると止まり、離れると再開する。APG の例と同じ動きで、APG パターンの「マウスが乗っている間は止まる」とも合っている。
- `prefers-reduced-motion: reduce` のときは、読み込み時に再生を始めない（APG の例と同じ）。ただし次の点が APG の例と違う。
  - 判定は読み込み時に `.matches` を 1 回読むだけで、設定の変更には追従しない。
  - `focusout`、`mouseleave`、ドラッグの終了（`pointerUp`）で呼ばれる再開処理は、`playOnInit` に関係なく再生を始める。設定が `reduce` でも、マウスを乗せて離すか、スライド内のリンクからフォーカスを外すと、5 秒ごとの自動再生が始まる（`reduce` のときは Embla の `duration` が 0 なので、切り替えは瞬時になる）。2.2.2 の解説は、ホバーのような間接的な操作で始まる動きも「自動で始まる」に含めている。
- `aria-live` は使っていない。APG では `aria-live` は任意である。
- 画面外のスライドも支援技術から読めるので、スクリーンリーダーで読んでいる途中にスライドが切り替わると、APG パターンの冒頭が挙げる混乱（スライド 1 の続きのつもりでスライド 2 の要素を聞く）が起こりうる。ただし Works 一覧ではスライドが DOM から消えるわけではないので、APG が想定する「見えるスライドだけが読める」構成とは前提が違う。

## 5. 幅によってグリッドに切り替えるとき

### 指針

APG、WCAG、WAI チュートリアル、Embla のどれにも、カルーセルを幅によってグリッドに切り替える場合の記述は見つからなかった。

近い記述として次がある。

- ARIA 1.2 の `aria-roledescription`：役割の名前を上書きする属性で、不適切に使うと要素の理解や操作を妨げうるとしている（"inappropriately using aria-roledescription may inhibit users' ability to understand or interact with an element."）。
- ARIA 1.2 の `region`：ラベルが必須で（MUST）、他のランドマークで表せない、利用者が移動したくなるほど重要な内容に限るよう求めている（SHOULD）。
- APG パターン：スライドの位置と総数をラベルにするのは、`group` が `aria-setsize`・`aria-posinset` を持てないための例外で、通常は位置と総数を名前に入れるのは適切ではないとしている（"Normally, including set position and size information in an accessible name is not appropriate."）。

### トップ

- `sm`（680px）以上では Embla を `active: false` にし、`aria-roledescription` と `tabindex` を JavaScript で外す。
- `role="region"` と `aria-label="注目作品"` は残る。`region` ランドマークとして残り、外側の `<section>` の `region` と入れ子のままになる。
- スライドの `aria-label="1 / 4"` は残る。
- ←/→ の `keydown` 処理は付いたまま。コンテナ自体にはフォーカスできなくなるが、スライド内のリンクにフォーカスして ←/→ を押すと、処理が動いて `preventDefault()` される。Embla 8.6.0 の `scrollTo` は `options.active` が `false` なら何もしないので、スライドは動かない。
- インジケーターは CSS の `display: none` で隠れる。

### Works 一覧

- `lg`（960px）以上では Embla と Autoplay を `active: false` にするが、属性は変えない。
- `role="group"`、`aria-roledescription="カルーセル"`、`aria-label`、`tabindex="0"`、スライドの `aria-label="1 / 4"` がすべて残る。グリッドの状態でも、支援技術には「カルーセル」と伝わり、操作のないコンテナがタブ移動の対象になる。
- インジケーターは CSS の `display: none` で隠れる（もともと `aria-hidden="true"`）。

2 ページはグリッドに切り替わる幅も違う（トップは `sm` = 680px、Works 一覧は `lg` = 960px。`src/styles/breakpoints.ts`）。

## 6. embla-carousel の公式の対応

使っているバージョンは `embla-carousel` と `embla-carousel-autoplay` の 8.6.0（`package.json` は `^8.6.0`、`package-lock.json` で 8.6.0 に固定）。npm の `latest` は 8.6.0、`next` は 9.0.0-rc04 である。

### v8（使っているバージョン）

- アクセシビリティ用の公式プラグインはない。v8 の資料のプラグイン一覧は Autoplay、Auto Scroll、Auto Height、Class Names、Fade、Wheel Gestures だけである。
- 本体（8.6.0）も Autoplay（8.6.0）も、ARIA 属性や `tabindex` を一切付けない（ソースで確認）。role、ラベル、インジケーターの状態などは利用者が自分で付ける前提である。
- v8 の公式ガイドのドットボタンと前後ボタンの例には、ARIA 属性も説明もない。ドットは `<button class="embla__dot">` で、現在のものはクラス（`embla__dot--selected`）で示すだけ。前後ボタンは見えるテキストのある `<button>` で、端に来たら `disabled` 属性を付ける。
- アクセシビリティに関わる機能は次の 2 つだけである。
  - `watchFocus`（既定 `true`）：スライドがフォーカスを受けたら、そのスライドまで移動する。資料の説明は "Embla automatically watches the slides for focus events. The default callback fires the slideFocus event and scrollTo to the focused element." で、Tab キーに限る点はソースにしか書かれていない。
  - `breakpoints`：`'(prefers-reduced-motion: reduce)': { duration: 0 }` のように書けば移動のアニメーションを消せる、と資料が案内している。両ページともこの書き方を使っている。
- Autoplay の資料には、アクセシビリティ、WCAG、一時停止ボタンの記述はない。`play()`・`stop()`・`isPlaying()` のメソッドと `autoplay:play`・`autoplay:stop` のイベントがあるので、一時停止ボタンは自分で作ることになる。`stopOnFocusIn` の説明は "When enabled, autoplay will stop when a focusable element inside the carousel recieves focus. If stopOnInteraction is false , autoplay will resume when the user leaves focus." で、`stopOnInteraction: false` ならフォーカスが外れると再開することは資料にも書かれている。止まる条件が Tab キーによるフォーカスに限られることは、前節のとおりソースにしかない。

### v9（RC）

- 公式の `embla-carousel-accessibility` プラグインがある。npm の 9.0.0-rc04 は peerDependencies が `embla-carousel@9.0.0-rc04` で、v8 では使えない。資料は v9 について「RC だが安定とみなしてよい」としている。
- 既定ではコンテナに `role="region"`、`aria-roledescription="carousel"`、`aria-label="Carousel"`、各スライドに `role="group"`、`aria-roledescription="slide"`、「Slide N of M」形式のラベルを付ける。前後ボタン・ドットボタンのラベル（「Go to slide N of M」）、ライブリージョン（任意。`announceChanges`）、自動再生中にライブリージョンの更新を止める `setUpdateLiveRegion` もある。各値はオプションで変えられる。
- 資料には、画面外のスライドへの `inert`・`aria-hidden`、キーボード操作、自動再生の一時停止ボタンの記述はない。

## まとめ：論点ごとの現状

| 論点 | 指針の要点 | トップ | Works 一覧 |
| --- | --- | --- | --- |
| コンテナの role | `region` か `group`。ページの情報設計で選ぶ。操作部品も含む | `region`（`<section>` の region と入れ子）。インジケーターは外 | `group`。インジケーターは外（`aria-hidden`） |
| `aria-roledescription`・ラベル | コンテナに carousel 相当、ラベルにその語を入れない | 合っている | 合っている |
| スライド | `group` + `aria-roledescription="slide"`、固有名があればそれ、なければ "3 of 10" | `article` + `1 / 4`。role と roledescription がない | 同左 |
| 見えないスライド | 画面外に出すだけで隠すのは混乱のもと（APG） | 読める・タブで届く | 同左 |
| インジケーター | 任意。tabs 形式か、ボタンの group（現在は `aria-disabled="true"`） | ボタンの group。現在は `aria-current`。名前はスライド名と不一致 | 飾り（`aria-hidden`）。操作できない |
| 前後ボタン | APG は必要としている | なし | なし |
| ←/→ | Tabbed の tablist の中だけ。コンテナの `tabindex` は記述なし。WCAG はキーを指定しない | コンテナとスライド内のリンクで ←/→ | なし（`tabindex="0"` だけ） |
| 一時停止ボタン | 自動再生なら APG は必要。WCAG 2.2.2 は何らかの仕組みを必要とする | 自動再生なし | なし |
| フォーカス・ホバーで停止 | APG：フォーカスで止まり、ボタンまで再開しない。ホバー中は止まる。2.2.2 の解説：フォーカス中だけ止まるのは仕組みとみなさない | 該当なし | ホバーで停止と再開。Tab によるスライドへのフォーカスでだけ止まり、外れると再開 |
| `aria-live` | 任意。回転中 `off`、停止中 `polite` | なし | なし |
| reduced motion | APG の例は停止で始める。WCAG 2.3.3（AAA）の達成方法に C39 | 移動の時間を 0 | 読み込み時は再生しないが、ホバーやフォーカスの後に再生が始まる |
| グリッド切り替え | 記述なし | `aria-roledescription`・`tabindex` を外す。`region`・ラベル・`1 / 4`・`keydown` 処理は残る | すべて残る |
| Embla の公式対応 | v8 にはなし。v9 RC に Accessibility プラグイン | — | — |

## 確かめられなかったこと

- グリッドに切り替えるときの扱いは、どの一次資料にも記述がなかった。
- 見るだけのインジケーターに `aria-hidden` を付けることの是非は、APG にも WCAG にも直接の記述がなかった。
- OS の reduced motion の設定が WCAG 2.2.2 の「仕組み」に当たるかは、解説に書かれていない。
- `aria-label="1 / 4"` が日本語のスクリーンリーダーでどう読み上げられるかは試していない。
- Embla 初期化前に、`tabindex="0"` のコンテナを矢印キーでスクロールできるかは試していない。
- 両ページの実際の動き（自動再生の停止と再開、フォーカスの移動）はブラウザーで試しておらず、Embla 8.6.0 のソースを読んで判断した。
- APG パターン本文と例 1 は、フォーカスが外れたあとに再開するかどうかで食い違っている。どちらが新しい意図かは資料から判断できない。
