# 自動公開の準備

`v1.2.0` のようなタグを push すると、GitHub Actions（`.github/workflows/release.yml`）が Chrome Web Store にアップロードして審査に出します。
この文書は、そのために一度だけやる準備の手順です。

Google へのログインには Workload Identity Federation を使います。
GitHub に秘密の鍵を置かず、このリポジトリのワークフローだけが、決めたサービスアカウントとして Chrome Web Store API を呼べるようにします。

## 前提

- Chrome Web Store に初回の公開が済んでいること（API では新しいアイテムを作れないため）
- [gcloud CLI](https://cloud.google.com/sdk/docs/install) が入っていて、`gcloud auth login` 済みであること
- [gh CLI](https://cli.github.com/) が入っていること

## 1. 値を決める

ターミナルで次の変数を設定しておきます。`PROJECT_ID` は新しく作るか、既にある Google Cloud プロジェクトの ID にします。

```sh
PROJECT_ID="your-gcp-project-id"
REPO="hatsu38/youtube-hide-duration"
SA_NAME="chrome-web-store-publisher"
SA_EMAIL="${SA_NAME}@${PROJECT_ID}.iam.gserviceaccount.com"
```

## 2. Chrome Web Store API を有効にする

```sh
gcloud services enable chromewebstore.googleapis.com --project="${PROJECT_ID}"
```

## 3. サービスアカウントを作る

ロールは付けなくて構いません。

```sh
gcloud iam service-accounts create "${SA_NAME}" \
  --project="${PROJECT_ID}" \
  --display-name="Chrome Web Store publisher"
```

## 4. サービスアカウントをデベロッパーダッシュボードに登録する

1. [デベロッパーダッシュボード](https://chrome.google.com/webstore/devconsole) を開く
2. 左のメニューの「アカウント」を開く
3. サービスアカウントの欄に `SA_EMAIL` の値（`chrome-web-store-publisher@<PROJECT_ID>.iam.gserviceaccount.com`）を入れて保存する

登録できるサービスアカウントは、パブリッシャーごとに 1 つだけです。

## 5. Workload Identity のプールとプロバイダを作る

プロバイダの `--attribute-condition` で、このリポジトリからのログインだけを受け付けるようにしています。

```sh
gcloud iam workload-identity-pools create "github" \
  --project="${PROJECT_ID}" \
  --location="global" \
  --display-name="GitHub Actions Pool"

gcloud iam workload-identity-pools providers create-oidc "youtube-hide-duration" \
  --project="${PROJECT_ID}" \
  --location="global" \
  --workload-identity-pool="github" \
  --display-name="youtube-hide-duration" \
  --attribute-mapping="google.subject=assertion.sub,attribute.actor=assertion.actor,attribute.repository=assertion.repository,attribute.repository_owner=assertion.repository_owner" \
  --attribute-condition="assertion.repository == '${REPO}'" \
  --issuer-uri="https://token.actions.githubusercontent.com"
```

## 6. このリポジトリがサービスアカウントを使えるようにする

```sh
POOL_ID=$(gcloud iam workload-identity-pools describe "github" \
  --project="${PROJECT_ID}" \
  --location="global" \
  --format="value(name)")

gcloud iam service-accounts add-iam-policy-binding "${SA_EMAIL}" \
  --project="${PROJECT_ID}" \
  --role="roles/iam.workloadIdentityUser" \
  --member="principalSet://iam.googleapis.com/${POOL_ID}/attribute.repository/${REPO}"
```

設定が反映されるまで、5 分ほどかかることがあります。

## 7. リポジトリ変数を登録する

どれも秘密の値ではないので、Secrets ではなく Variables に入れます。
`CWS_PUBLISHER_ID` は、デベロッパーダッシュボードの「パブリッシャー」→「設定」で確認できます。

```sh
PROVIDER=$(gcloud iam workload-identity-pools providers describe "youtube-hide-duration" \
  --project="${PROJECT_ID}" \
  --location="global" \
  --workload-identity-pool="github" \
  --format="value(name)")

gh variable set GCP_WORKLOAD_IDENTITY_PROVIDER --repo "${REPO}" --body "${PROVIDER}"
gh variable set GCP_SERVICE_ACCOUNT --repo "${REPO}" --body "${SA_EMAIL}"
gh variable set CWS_EXTENSION_ID --repo "${REPO}" --body "hbdoaenkcmnkbljilnmgcgfancllfndo"
gh variable set CWS_PUBLISHER_ID --repo "${REPO}" --body "<パブリッシャー ID>"
```

## 更新を出す手順（準備が済んだあと）

1. ブランチを切って変更し、`manifest.json` の `version` を上げる（CI が、上げ忘れを PR で止めます）
2. PR をマージする
3. `main` でタグを打って push する

   ```sh
   git switch main && git pull
   git tag "v$(jq -r .version manifest.json)"
   git push origin --tags
   ```

4. Actions の「Release」が、ZIP の作成 → アップロード → 審査への提出 → GitHub Release の作成まで進めます
5. 審査に通ると、そのまま公開されます

## うまくいかないとき

- **ログインの段階で失敗する**：手順 6 のあと 5 分たっているか、リポジトリ変数の値が合っているかを確かめてください。
- **アップロードで 403 になる**：手順 4 のサービスアカウントの登録が済んでいるか確かめてください。
- **公開範囲を変えた直後に審査への提出で失敗する**：ダッシュボードで公開範囲を手で変えたときは、一度ダッシュボードから手で公開するまで API からは公開できません。
- **前の版がまだ審査中**：審査中に新しい版は出せません。結果が出てからタグを打ち直してください。
