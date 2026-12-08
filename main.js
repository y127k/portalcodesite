'use strict';

const portalInput = document.getElementById('portalcode-input');

portalInput.addEventListener('input', function() {
    // まず数字以外の文字をすべて削除して数字だけにする
    let nums = this.value.replace(/[^0-9]/g, '');
    
    // 3文字目以降の場合、自動でハイフンを挟む
    if (nums.length > 3) {
        this.value = nums.slice(0, 3) + '-' + nums.slice(3, 7);
    } else {
        this.value = nums;
    }
});


// ●リクエストURLとパラメータ（注文書）を準備する
document.getElementById('search-btn').addEventListener('click', () => {
  // 1. 入力された郵便番号を取得
  const zipInputValue = document.getElementById('portalcode-input').value;

  // 2. リクエストURLとパラメータを合体させる
  const requestUrl = `https://zipcloud.ibsnet.co.jp/api/search{zipInputValue}`;
  
  // 次のステップへ...
  fetchAddress(requestUrl);
});


// ●APIにデータをリクエストする（Fetch API）
function fetchAddress(requestUrl) {
  fetch(requestUrl)
    .then(response => response.json()) // 届いたデータをJavaScriptで読める形（JSON）にする
    .then(data => {
      // 【ステップ4＆5】データの中身をチェックする
      handleResponse(data);
    })
    .catch(error => {
      // 通信自体が失敗したときのエラー処理
      alert('通信エラーが発生しました。ネットワーク環境を確認してください。');
    });
}


// ●レンスポンスフィールドを解析する
// ●画面に表示する ＆ エラー処理
// APIから返ってくるデータ（レスポンスフィールド）には、以下のような名前で住所が入っています。
// • status: 成功したら 200 が入る
// • results: 住所データの配列（address1が都道府県、address2が市区町村、address3が町域名）
// 届いたデータが正常なら画面に住所を出し、存在しない郵便番号だった場合はエラーとして処理します。
function handleResponse(data) {
  const resultDiv = document.getElementById('addressResult');
  resultDiv.textContent = ''; // 前回の結果をクリア

  // エラー処理：API側でエラー（ステータスが200以外）が発生した場合
  if (data.status !== 200) {
    resultDiv.textContent = `エラー: ${data.message}`;
    return;
  }

  // エラー処理：入力された郵便番号が存在しなかった場合（resultsが空っぽ）
  if (data.results === null) {
    resultDiv.textContent = '該当する住所が見つかりませんでした。';
    return;
  }

  // 正常にデータが届いた場合、レスポンスフィールドから住所を取り出して結合
  const addressData = data.results[0];
  const fullAddress = `${addressData.address1}${addressData.address2}${addressData.address3}`;

  // 画面に表示
  resultDiv.textContent = `住所：${fullAddress}`;
}