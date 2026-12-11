'use strict';

const portalcodeInput = document.getElementById("portalcode-input");
const searchBtn = document.getElementById("search-btn");
const addressResult = document.getElementById("addressResult");

// 検索ボタンをクリックしたとき
searchBtn.addEventListener("click", async (event) => {

  // formの送信を防ぐ
  event.preventDefault();

  // 入力された郵便番号の前後の空白を取り除く
  let postalCode = portalcodeInput.value.trim();

  // 空欄チェック
  if (postalCode === "") {
    addressResult.textContent = "郵便番号を入力してください。";
    return;
  }

  // 半角数字とハイフン以外が含まれていないか確認
  if (!/^[0-9-]+$/.test(postalCode)) {
    addressResult.textContent = "半角数字で入力してください。";
    return;
  }

  // ハイフンを取り除く
  postalCode = postalCode.replace(/-/g, "");

  // 7桁チェック
  if (!/^[0-9]{7}$/.test(postalCode)) {
    addressResult.textContent = "郵便番号は7桁で入力してください。";
    return;
  }

  // ハイフンを付ける
  const formattedPostalCode =
    postalCode.slice(0, 3) + "-" + postalCode.slice(3);

  // 入力欄にもハイフン付きで反映
  portalcodeInput.value = formattedPostalCode;

  try {

    // APIにアクセス
    const response = await fetch(
      `https://zipcloud.ibsnet.co.jp/api/search?zipcode=${postalCode}`
    );

    // 通信エラーの確認
    if (!response.ok) {
      throw new Error("通信に失敗しました");
    }

    // JSONに変換
    const data = await response.json();

    // 住所が見つからなかった場合
    if (data.results === null) {
      addressResult.textContent = "該当する住所が見つかりませんでした。";
      return;
    }

    // 住所を取得
    const result = data.results[0];

    const address =
      result.address1 +
      result.address2 +
      result.address3;

    // 住所を表示
    addressResult.textContent = address;

  } catch (error) {

    console.error("エラーが発生しました:", error);
    addressResult.textContent = "住所の取得に失敗しました。";

  }

});
