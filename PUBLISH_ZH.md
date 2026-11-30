# 发布到 Hechen-cc/SLAR-GDA

目标仓库：https://github.com/Hechen-cc/SLAR-GDA

目标网页：https://hechen-cc.github.io/SLAR-GDA/

仓库文件已按此网址配置。`web/`包含网站与全部预测结果；`.github/workflows/pages.yml`是自动部署配置。四个下载链接对应的文件、实际结果分块和数据来源均已在README说明。

## 推送

在本目录打开终端并使用你自己的GitHub登录完成推送：

```powershell
git push -u origin main
```

若Git提示登录，在GitHub的正常登录页面完成即可，不要把密码或访问令牌贴到聊天中。不要强制推送覆盖其他远端提交。

## 启用网页

1. 打开仓库的 **Settings → Pages**。
2. 在 **Build and deployment → Source** 选择 **GitHub Actions**。
3. 打开 **Actions → Publish SLAR_GD website → Run workflow**，选择`main`运行一次。
4. 等部署成功后打开上方目标网址。推送成功和网页上线是两个步骤，以Actions中的部署结果为准。

若使用本地预览，运行`python serve.py`，访问`http://127.0.0.1:8766/SLAR-GDA/`。

本发布包只包含网站、完整模型的预测排名和配套文件，不含论文、模型权重、其他消融模型、原始训练特征或医院私有数据。
