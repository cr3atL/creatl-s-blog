# 楼上的电钻是怎么绕过操作系统直接给程序员打断点的

今天是[公园](https://cr3atl.github.io/creatl-s-blog/wiki/#p365905) 2026 年 12 月 17 日，笔者有一个关于[地质学](https://cr3atl.github.io/creatl-s-blog/wiki/#p1520962)方面的问题想请教一下[楼上](https://cr3atl.github.io/creatl-s-blog/wiki/#p129009)这位从事[采矿](https://cr3atl.github.io/creatl-s-blog/wiki/#p1396233)工作的[朋友](https://cr3atl.github.io/creatl-s-blog/wiki/#p685061)。

你[他妈的](https://cr3atl.github.io/creatl-s-blog/wiki/#p2971274)大[早上](https://cr3atl.github.io/creatl-s-blog/wiki/#p218052)的拿个死妈电光毒龙[钻](https://cr3atl.github.io/creatl-s-blog/wiki/#p25052)在我[头顶](https://cr3atl.github.io/creatl-s-blog/wiki/#p7763905)[开凿](https://cr3atl.github.io/creatl-s-blog/wiki/#p524762)了一个上午了，你妈的[骨灰](https://cr3atl.github.io/creatl-s-blog/wiki/#p156091)到底是跟什么[矿](https://cr3atl.github.io/creatl-s-blog/wiki/#p8004067)伴生的？

![米尔钻石矿与旁边的居民区](./upstairs.webp "楼上在业主群里发的图，说就打了一个眼，挂窗帘用的。")

笔者目前主要靠用[蟒蛇语言](https://cr3atl.github.io/creatl-s-blog/wiki/#p694728)开发 AI 短剧工作[流](https://cr3atl.github.io/creatl-s-blog/wiki/#p20876)获取[中国元](https://cr3atl.github.io/creatl-s-blog/wiki/#p483)。简单介绍一下这个东西是干什么的，你给它喂进去一份[剧本](https://cr3atl.github.io/creatl-s-blog/wiki/#p72594)，它会自己拆[分镜](https://cr3atl.github.io/creatl-s-blog/wiki/#p505160)，找出每个镜头里出场的角色，给对应的参考图和提示词一起发过去[排队](https://www.12306.cn/)，出片之后下载到本地，最后按照镜号给你[组装](https://www.lego.com/zh-cn/)成一个剪映草稿。

以前一个镜头生成失败了需要你亲自坐在电脑面前点一下重新生成，现在笔者通过十几行[蟒蛇](https://www.python.org/)代码实现了失败自动[重试](https://cr3atl.github.io/creatl-s-blog/wiki/#p273508)，也就是说即使你已经躺在床上睡着了，这个东西依然具备在没有你本人参与的情况下连续[花你三次钱](https://www.alipay.com/)的能力。

![一条盘在树皮上的球蟒](./python.webp "甲方问我能不能把整个运行环境打个包寄给他。我问了，顺丰不收。")

[甲方](https://cr3atl.github.io/creatl-s-blog/wiki/#p5594009)对这个功能非常满意，问我能不能再加一个，生成[成功](https://http.cat/200)了但是他不满意的也自动重试一下。

笔者对着这个需求进行了长达一上午的[深度思考](https://www.deepseek.com/)，目前唯一没想明白的地方是我从哪获取他不满意的[回调](https://www.10086.cn/)。我他妈甚至连他什么时候睡醒都不知道。

很显然[楼上这位朋友](https://cr3atl.github.io/creatl-s-blog/wiki/#p747823)在这方面的技术水平远高于笔者。

他每隔三分钟使用一次[高频振动仪](https://cr3atl.github.io/creatl-s-blog/wiki/#p9854)隔着一层[钢筋混凝土](https://cr3atl.github.io/creatl-s-blog/wiki/#p117818)[殴打](https://cr3atl.github.io/creatl-s-blog/wiki/#p306230)我的脑壳，导致笔者的智商下降到 **[30](https://cr3atl.github.io/creatl-s-blog/wiki/#p253823)** 并且在一[普朗克时间](https://cr3atl.github.io/creatl-s-blog/wiki/#p312838)内就[停止](https://cr3atl.github.io/creatl-s-blog/wiki/#p4529286)了思考，最终是会导致笔者的中国元被减少的，这他妈非常**严重**你不懂[吗](https://cr3atl.github.io/creatl-s-blog/wiki/#p1118966)？

笔者一开始认为楼上这个死妈电钻的工作[周期](https://cr3atl.github.io/creatl-s-blog/wiki/#p100969)是三分钟，但是经过一上午的观察笔者发现这个说法其实非常不[严谨](https://cr3atl.github.io/creatl-s-blog/wiki/#p242791)，因为每次他钻完之后笔者都需要花费大约三分钟的时间才能想起来自己刚才他妈的在想什么。

很显然三分钟是笔者的[性能参数](https://www.intel.cn/)。

但是他是怎么[知道](https://cr3atl.github.io/creatl-s-blog/wiki/#p3493499)我想起来了的？

我他妈在自己的电脑上想中断一下我自己写的 [Python](https://docs.python.org/zh-cn/3/) 程序尚且需要先拿[鼠](https://cr3atl.github.io/creatl-s-blog/wiki/#p676922)标点一下[终端](https://cr3atl.github.io/creatl-s-blog/wiki/#p413488)窗口再按 `Ctrl+C`，有时候没点准还给聊天记录里的一句「好的收到」复制了。楼上这位朋友连我的[窗口](https://cr3atl.github.io/creatl-s-blog/wiki/#p109872)朝哪开都不知道就直接给我本人下了一个[条件断点](https://cr3atl.github.io/creatl-s-blog/wiki/#p262983)。

条件是[我想起来了](https://cr3atl.github.io/creatl-s-blog/wiki/#p141676)。

为了搞清楚这个事情笔者和楼上这位朋友在他本人[不知情](https://cr3atl.github.io/creatl-s-blog/wiki/#p1743384)的情况下进行了一次非常严谨的双[盲](https://cr3atl.github.io/creatl-s-blog/wiki/#p22970)实验。双盲指的是我看不见他，他也看不见我，当然后面这一点目前存疑。

首先介绍一下笔者用来测试这个工作流的都市情感类追妻[火葬场](https://cr3atl.github.io/creatl-s-blog/wiki/#p576113)题材的[ai大粪](https://cr3atl.github.io/creatl-s-blog/wiki/#p9544052)《离婚后，陆总发现前妻竟是当年和自己结婚的那个女人》。

男一号是身价高达八千亿中国元的[京圈](https://cr3atl.github.io/creatl-s-blog/wiki/#p162439)[太子爷](https://cr3atl.github.io/creatl-s-blog/wiki/#p1119970)[陆由器](https://cr3atl.github.io/creatl-s-blog/wiki/#p95005)，女一号叫[苏妲水](https://cr3atl.github.io/creatl-s-blog/wiki/#p329989)。第一集陆由器在民政局门口看见一辆[劳斯莱斯](https://www.rolls-royce.com/)过来接苏妲水，摘下墨镜对身边的[助理](https://cr3atl.github.io/creatl-s-blog/wiki/#p21056)说

> 查一夏，查一下这个女人，[三分钟](https://cr3atl.github.io/creatl-s-blog/wiki/#p13539)之内我要她的全部资料。

笔者在这里顺便向[即梦](https://jimeng.jianying.com/)道个歉，昨天晚上我一直以为是这个傻逼给「查一下」念了两遍，重新[生成](https://cr3atl.github.io/creatl-s-blog/wiki/#p139049)了六次之后我才想起来陆由器的助理姓查，叫[查一夏](https://www.baidu.com/)。

可能有人要说查这个字当姓氏用的时候念 [zhā](https://cr3atl.github.io/creatl-s-blog/wiki/#p4481)。这个事情查一夏知道，陆由器不知道，查一夏一个月[八千](https://cr3atl.github.io/creatl-s-blog/wiki/#p152067)也没敢说。

今天上午测到第 48 集，陆由器终于查明了这个女人的身份，赶在苏妲水上车之前扑通一声给她跪下了。至于为什么 47 集过去了这两个人还在民政局门口，因为中间插播了 46 集[回忆](https://cr3atl.github.io/creatl-s-blog/wiki/#p1436)，查一夏确实在三分钟之内完成了工作。

这个镜头唯一的难点在于苏妲水这个人[家教](https://cr3atl.github.io/creatl-s-blog/wiki/#p4150)非常好，每次陆由器给她跪下她都要赶紧[跪回去](https://cr3atl.github.io/creatl-s-blog/wiki/#p157596)，生怕占了人家什么便宜。笔者给提示词里的「苏妲水站着不动」改成了「苏妲水始终保持站立，双腿伸直，[膝关节](https://cr3atl.github.io/creatl-s-blog/wiki/#p259053)不得弯曲」，这次她确实没跪。

她给陆由器也搀起来了。

我他妈给你俩办个[婚礼](https://cr3atl.github.io/creatl-s-blog/wiki/#p78497)得了。

![两只王企鹅面对面，旁边一只低着头](./episode-48.webp "提示词原文「两人身穿燕尾服，深情对视，查一夏在一旁低头不语。」")

更气人的是笔者打开[日志](https://www.dingtalk.com/)看了一下，陆由器跪了，`success`，苏妲水跪了，`success`，两个人都没跪，`success`，有一次他俩给查一夏跪下了也是 `success`。我写的失败自动重试从昨天上线到现在一次都没触发过。

我把夫妻对拜的那一版发给甲方，半分钟之后收到了两个字。

> [在吗](https://weixin.qq.com/)

我操，回调。

说回这个双盲实验，笔者首先打开[剪映](https://www.jianying.com/)，把工作流给我攒的这十几段夫妻对拜挨个拖到[时间线](https://cr3atl.github.io/creatl-s-blog/wiki/#p14211)上，戴上耳机一帧一帧的看，期间甚至非常有心机的在陆由器的膝盖接触地面的一瞬间按了一下空格皱了一下眉头然后往回倒了两帧。笔者认为这个[工作状态](https://cr3atl.github.io/creatl-s-blog/wiki/#p225368)已经足以骗过国内绝大多数的制片人了，然而楼上这位朋友不为所动。

然后笔者打开[哔哩哔哩弹幕网](https://www.bilibili.com/)观看了一个老头给[驴](https://cr3atl.github.io/creatl-s-blog/wiki/#p41814)修蹄子的视频，修到第二头驴的左后蹄的时候笔者突然意识到一个问题，我他妈连第一头驴的[脸](https://cr3atl.github.io/creatl-s-blog/wiki/#p6563497)都没见过，我怎么知道这已经是第二头驴了？

那我他妈为什么非得让这两个人出现在一个画面里？我给拆分镜的地方改一下，碰见这种情况自动拆成一组[正反打](https://cr3atl.github.io/creatl-s-blog/wiki/#p167123)，单独拍一个陆由器下跪然后切一个苏妲水的脸，她底下就是在[蹬自行车](https://cr3atl.github.io/creatl-s-blog/wiki/#p289625)跟我有任何关系吗？

> 滋。

我操我还没[切](https://cr3atl.github.io/creatl-s-blog/wiki/#p5253)回去呢。

直到这个时候我的电脑都认为我在看驴。

![一头露着牙笑的驴](./donkey.webp "应部分读者要求补一张正脸。具体是第几头笔者也不清楚。")

笔者上个礼拜刚给工作流做了[断点](https://cr3atl.github.io/creatl-s-blog/wiki/#p186374)恢复，哪怕你生成到第 48 集的时候突然给电脑电源拔了，下次启动的时候它也知道前 47 集已经做完了。今天上午整个工作流里唯一一个每次被中断之后都得从头读一遍剧本才能想起来现在演到哪了的东西是我。

于是笔者决定给自己也做一个[断点恢复](https://cr3atl.github.io/creatl-s-blog/wiki/#p141678)，趁着还记得自己刚才在想什么赶紧给它写下来，这样下次被钻傻了只需要读一遍上次留下来的[工作交接](https://cr3atl.github.io/creatl-s-blog/wiki/#p8924935)就可以继续干活了。为此笔者在电脑上新建了一个叫做 `请输入文本.md` 的文件，也就是各位目前正在阅读的这个文件，在本文诞生之前这个文件的全部内容如下

> 苏妲水两条腿都不要了，直接切

我寻思人家出于礼貌给你回了个礼罪也不至于这么重吧。

然后笔者意识到写这句话的人一定是知道这个镜头怎么拆的，我得赶紧问问他直接切他妈哪去。

看了一下文件的[最后修改时间](https://cr3atl.github.io/creatl-s-blog/wiki/#p7069919)，三分钟前。

我有点[怀念](https://cr3atl.github.io/creatl-s-blog/wiki/#p411123)这个人。

> [查一夏](https://www.sogou.com/)，三分钟之内我要[这个傻逼](./index.md)的全部资料。

可能有人就要问了你他妈改两行蟒蛇代码都能让人钻成这个逼样你是怎么写完这么长一篇文章的？

这个倒是不用记。

我每次写着写着忘了刚才为什么要骂他，他都会亲自给我[演示](https://cr3atl.github.io/creatl-s-blog/wiki/#p3197743)一遍。

## 图片来源

以下照片来自 Wikimedia Commons，仅缩放并转为 WebP，图注为本文所加。

- [米尔钻石矿](https://cr3atl.github.io/creatl-s-blog/wiki/#upstairs) · Igor Dvurekov · [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)
- [球蟒](https://cr3atl.github.io/creatl-s-blog/wiki/#python) · Brian Gratwicke · [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/)
- [王企鹅](https://cr3atl.github.io/creatl-s-blog/wiki/#episode-48) · amanderson2 · [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/)
- [笑驴](https://cr3atl.github.io/creatl-s-blog/wiki/#donkey) · Wendy · [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/)
