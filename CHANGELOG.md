# CHANGELOG — saas-identity-platform-nextjs

格式参照 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)。

## [Unreleased]

- feat(login): **登录页减负（2026-12-31 用户定，TDD red-first，全门 L0-L5 exit 0；spec/plan `xr-code-suite/docs/superpowers/{specs,plans}/2026-12-31-login-page-declutter*`）**——IdP 登录页信息密度收口三件：①切换器收右上角 compact 形态（CardHeader flex 两栏，`w-36 shrink-0`；选择发生地仍在本页，1.B㉒ 语义不变）；②演示账号三行盒改单行跟随语言——新增 `DEMO_USERNAME_BY_LOCALE` 映射（zh-CN→alice，其余→alice-<小写后缀>，B 案 per-locale 演示用户所见即所用），chip 点击自动填用户名框，`dev123456` 同行展示；③删后端模式解释句 `login.backendModeHint`（BackendBadge 本身已显当前后端），`login.description.oauth/default` 换短文案。测试：`tests/unit/i18n.test.ts` 增映射六键齐全 1 例；`tests/integration/login-declutter.test.tsx` 4 例（en chip=alice-en 点击填充 / OAuth 回跳短文案 / 解释句删钉+新单行在 / 无效 ？locale 忽略）。兄弟仓同步清单：lab-nextjs 接收端同批（语言/后端只读徽标，交互闭环走本页 ？locale=/?backend= 回传）。

- feat(i18n): **六语文案长度 trim（2026-12-28 人批收尾批 Task 4，TDD red-first，全门 L0-L5 exit 0）**——用户批注「界面文案明显过长」的 messages.ts 侧收口：11 条超长值换短版正典（en clients.description 186→102 / login.description.oauth 107→82；de clients.description 197→94 / login.description.oauth 130→96 / login.description.default 74→64 / login.error.locked 68→53；es clients.description 203→99 / login.description.oauth 110→82 / login.description.default 73→55 / **login.title + shell.title 61→43「Plataforma de identidad SaaS multiinquilino」**；ja clients.description 84→52）；键集合/占位符集合不动（i18n 单测既有两断言零改动通过）。测试：`tests/unit/i18n.test.ts` 增逐键预算断言 1 例（12 预算行，= trim 后正典值长度钉住；红证 L4 2026-12-28T21:44 → 出红区 → 实现 → 绿）；`tests/integration/login-i18n.test.tsx` es 标题钉值随批对齐。兄弟仓同步清单：无（messages.ts 为 saasp 独有；zh-CN/zh-TW 零改动）。

- test(seeds)+fix(seeds): erp/crm 剔除回放第二批（2026-12-28 人裁，shared cc7e9a4；git grep 全仓扫描补漏）——三集成测试桩换锚 saas-console：role-menu-grant（APPS/MENUS_BY_APP 桩 erp→saas-console 0 菜单，切应用用例改锚「暂无菜单」空态）、tenant-applications-list（fixture 订阅行/客户端行 erp→saas-console，断言→SaaS 控制台）、user-menu（adminClients 桩四应用→两应用）；**prod 灌库源 `src/seeds/oauth_client.json` erp(…112)/crm(…113) 两块删除**（seed-db.mjs 直读，首批判只回放了钉数测试、灌库源漏网，本批补清，对齐 shared 正典 sortOrder 不重排）。全门 L0-L5 exit 0（37 文件/208 过 4 skip）。兄弟仓同步清单：saas-android AdminClientsViewModelTest 桩换真两应用同批；saas-swift 随「先放放」挂账。
- test(seeds): erp/crm 剔除回放（2026-12-28 人裁，shared cc7e9a4）——app-switch 应用下拉 4→2、three-way grants 3→2 两处钉数对齐新 base 口径；manifest 三处 count 同步在 shared 侧。
- chore(gen-shared): marker 刷至 shared ff07347（2026-12-28 CT SSOT §3 staleness 收账）——本批 shared i18n 种子 B 案推进的机械连带，gen 复跑生成物零 diff，仅补 marker 同步账。
- fix(login): **登录页语言切换器移到登录按钮下方（2026-12-27 用户令「切换语言要放到登录按钮下面」）**——`src/app/login/page.tsx` 把 `<LanguageSwitcher />` 从 `CardHeader`（用户名输入框上方）移到 `</form>` 之后、演示账号分隔区之前（`mt-4` 包裹）；切换器本体 `w-full` 与登录按钮同宽，布局不变形。登录 i18n 测试零改动全绿（仍按 `data-testid="language-switcher"` 定位）。兄弟仓同步清单：saas-react/vue/angular/flutter/swift、lab-swift 同批回放；已在按钮下方的 android/miniprogram/harmonyos/lab-flutter/react-native 不动。
- feat(i18n): **六语内页波 Phase 1（2026-12-27，TDD red-first，全门 L0-L5 exit 0）**——登录试点后的内页 UI chrome 全量翻译（方案 A：数据仍中文，后端/契约/CT 零改动）。`src/i18n/messages.ts` 六语补壳层/导航/状态/通用词/各页 key 集（zh-CN 保留既有字面量含标点原样，既有中文断言零破坏；de/es/ja/zh-TW/en 全键对齐 + 占位符对齐）；共享组件接线：`nav-items.tsx`（`buildNavItems(tenant, translate)` + `buildPathSegmentLabels(translate)`，默认 zh-CN 保持单参调用兼容）/`app-shell.tsx`（`useI18n` 驱动面包屑与 nav、locale 订阅实时更新）/`sidebar-nav.tsx`/`tenant-switcher.tsx`/`app-switcher.tsx`/`user-menu.tsx`/`status-badge.tsx`/`crud-dialog.tsx`/`confirm-dialog.tsx`/`loading-state.tsx`/`data-table.tsx`/`pagination-bar.tsx`/`tree-table.tsx`（`parentMenuOptions` 第三参 translate，默认 zh-CN）；8 个控制台页全量 `t()` 化（tenants / admin-users / admin-clients / menus / tenant-applications / members / roles / role-menus）：静态 FIELDS 模块常量改工厂函数随 locale 重算，toast/错误/弹窗标题与描述/空态/表头/按钮/aria-label 全走 key。测试：`tests/integration/inner-i18n.test.tsx` 4 例（StatusBadge 切换、租户页 en 全量+弹窗、渲染后切 locale 实时订阅、buildNavItems en）。phase lock 合规（L4 红证 2026-12-27T08:39 → --to green → 实现 → 全门 exit 0）。兄弟仓同步清单：lab-nextjs（内页波下批）；saas/lab react/vue/angular、flutter、react-native、miniprogram、android、harmonyos、swift（内页波镜像，逐仓排期）。
- feat(i18n): **六语登录试点（2026-12-26，TDD red-first，全门 L0-L5 exit 0）**——用户需求「saas+lab 案例仓增加英/日/简/繁/德/西六语，登录时选语言并确保界面不变形」，按方案 A 分阶段：本批 Phase 1 只译 UI chrome，数据库/测试数据/后端契约零改动（CT 无需同步），Phase 2 参考数据 code→label 映射挂账。实现：零依赖 i18n 内核 `src/i18n/messages.ts`（zh-CN 默认 + zh-TW/en/ja/de/es；原生语言名；zh-CN 键集作类型基）+ `src/i18n/index.ts`（`saas.locale` localStorage 为主、`saas_locale` cookie 缺省回退、`<html lang>` 同步、`t()` 占位符替换 + zh-CN 回退）+ `src/i18n/use-i18n.ts`（首帧模块默认值防 React 19 水合差异，mount 后恢复）+ `src/components/app/language-switcher.tsx`（DropdownMenu 六语选择器，登录页 CardHeader 挂载）；登录页全量文案 `t()` 化并给标题/说明加 `break-words`，切换器按钮 `min-w-0`+`truncate` 防长德语/西语撑破布局，BackendBadge 菜单标签本地化。SSO 跨 origin 传递：`buildSsoReturnUrl` 仅非默认语言追加 `?locale=<code>`（默认 zh-CN 保持既有 URL 形状，`backend` 参数不变）；登录页读取 `?locale=` 合法即落地。测试：`tests/unit/i18n.test.ts` 7 例（六语键/占位符对齐、切换持久化 + html lang、标题互异非空、initLocale 恢复 + 非法忽略 + cookie 回退、t 占位符与未知键回退）+ `tests/integration/login-i18n.test.tsx` 6 例（默认 zh-CN / 切 en 全量文案 + localStorage + html lang / zh-TW·ja·de·es 标题 / missing clientId 英文 toast / backend 菜单标签 / `?locale=ja` 恢复）+ `tests/integration/sso-return-url.test.ts` 增 locale 省略/随行 1 例。phase lock 合规（L4 红证 cookie 回退例实红 → 出红区 → 实现 → 全门 L0-L5 exit 0）。兄弟仓同步清单：saas-react/vue/angular（同款 i18n 内核 + 登录页选择器 + `buildSsoReturnUrl` locale 随行，下批）；跨仓共享 i18n SSOT 升格 shared 需人批；Phase 2 参考数据翻译挂账。
- chore(gen-shared): marker 刷至 shared 47ad8c1（2026-12-22 CT SSOT §3 staleness 零 diff 收账批）——invitations 死模型清理镜像已随 0aa9bf7 回放波在库，gen 复跑生成物零 diff，仅补 marker 同步账。本仓门 2026-12-22 收工 --all run3 轮 rc=0（树字节不变）。本笔只提交 .state/last-gen-shared.json；同仓 .state 其余运行件（alignment/phase/red/gate.partial）非本批面不混提交。
- docs(screenshots): **截图审核批①正式件入库（15 张，2026-12-21）**——按功能子项编号+序号命名（M00.F01.I01-01.png 形，同子项多图靠序号分），来源=saas-identity-platform-e2e ui-review 截图 tour 分发（teardown copyShotsToRepos，白名单=manifest 桩）；再生=跑 e2e 仓截图 tour。书/课件天然素材。

- feat(switcher): **OAuth 回跳 backend 参数发送端（2026-12-13 人裁「回传 backend 参数接线」，TDD red-first，全门 L0-L5 exit 0）**——用户报告「lab 流里在 saas 登录页选了 aspnetcore，登录后 lab 实际还是访问 nextjs 后端」根因闭环：saas 登录页（5101）的切换器写的是 saas 家族 `saas.api.backend`（另一 origin），对 lab 的 `lab.api.backend` 零作用；且 2026-12-09 idpAxios 同源钉死批后跳板流登录 POST 也与切换器无关——切换器在 lab 流里是纯装饰。修=新件 `src/lib/sso-return-url.ts` `buildSsoReturnUrl(redirectUri, code, state)`（code/state 透传 + `?backend=<getSelectedBackend()>` 随行，SSR "" 省略键），登录页三条回跳路径（已认证 auto-return / oauthReturn 提交后 / 跳板 authorize 后）统一改走构造器。接收端正典=lab-nextjs（state 校验通过后落地并按既有记账链对新后端重走 SSO）。测试：`tests/integration/sso-return-url.test.ts` 单测 3 例（未选=真默认 nextjs / 选 aspnetcore / state 空省键）+ `tests/integration/login-sso-return-backend.test.tsx` 接线 2 例（auto-return mount 即构造 / 跳板登录成功后构造）；phase lock 合规（L3 红证 TS2307→出红区→实现→全门）。兄弟仓同步清单：saas-react/vue/angular（各自登录页 OAuth 回跳构造点同款接 helper，RP 侧 lab-react/vue/angular 接收端回放见 lab-nextjs 清单）。

- fix(login): **登录页 IdP 分流——裸登录吃切换器 override，SSO 流保留同源钉死（2026-12-09
  prod 实测翻案，用户报告「选了 aspnetcore 登录仍走 nextjs」）**——1.A⑯ 把切换器收口到
  登录页并承诺「切换后下一个请求即生效，含登录 POST 本身」，但 idpAxios 仍无条件
  `baseURL: window.location.origin`（2026-09-23 INVALID_GRANT 修复的遗留形状），登录
  POST 永远打本仓后端，切换器选择只落 localStorage 不生效。修=useMemo 内按 URL 参数
  分流：带 OAuth 参数（`?code=&redirect_uri=` 回跳 / `?redirect_uri=&client_id=` 跳板）
  → 钉同源不变（authorize 领的 code 必须落在与页面同源的后端内存里，RP 配对换 token
  才对得上——原回归语义完整保留）；裸登录页（无 OAuth 参数）→ baseURL 不设，全局拦截
 器回填 getApiBaseUrl()=吃切换器 override（拦截器只在 baseURL 为空时覆盖）。测试：
  tests/integration/login.test.tsx 新 describe「登录页 IdP 分流」3 例（裸登录不钉 /
  SSO 回跳钉 / OAuth 跳板钉，hook options 捕获断言 baseURL）；phase lock 合规——L4
  官方红灯证 2026-12-09T23:36（裸登录例 `expected 'http://localhost:3000' to be
  undefined`）→ --to green → 实现 → 定向 14/14 + 整门 L0-L5 exit 0。CORS 前置已核：
  aspnetcore 部署白名单含 saas-nextjs origin（deploy 脚本三处），跨源登录 POST 可达。
  兄弟仓同步清单：无（lab-nextjs 走 override-honoring baseUrl 无此钉；SPA 三仓跨源
  by design）。

- feat(switcher): **切换器登录页收口批 1.A⑯（2026-12-09 人裁五裁定，TDD red-first，全门 L0-L5 exit 0）**——①注册表三→七栈全量（nextjs/aspnetcore/springboot/rails/fastapi/laravel/go；dev 端口 5101/5104/5105/5106/5107/5110/5111，prod `saas-<stack>.xiangru.uk`；1.C-1 判据 CT TARGETS 全契约管理后端）；②真默认 `DEFAULT_BACKEND_KEY="nextjs"`：浏览器未选/无效 key 归一到 nextjs，SSR（无 window/localStorage）仍 ""（服务端同源 env 语义不归一）；③「env 默认（部署配置）」项退役，badge 触发器标签默认档显示 nextjs；④切换器只放登录界面（app-shell footerExtras 挂载撤除，登录页 plain 变体挂载保留）；⑤下拉 w-56→w-80。测试：`tests/unit/backend-config.test.ts`（纯函数 13 例，镜像 saas-react 正典形状）+ `tests/integration/backend-badge.test.tsx`（dom 3 例：app-shell 卸载面/登录页挂载面/下拉形状）+ 旧 `login.test.tsx` 两例随批翻面（env 默认断言退役 → 真默认+无效 key 自愈归一；phase lock 两轮合规：L3 红证→实现→旧测试红证→改旧测试→全门绿）。兄弟仓同步清单：saas-react/vue/angular（1.C-4 波：去 env 项+默认 nextjs+登录页 only+加宽，tag 部署随下批人裁排期）。
- refactor(contract): 2026-12-08 人裁①③批回放（shared 0aa9bf7，gen-shared 重放
  marker 同步）——本仓此前邀请链已退役（2026-11-04 人裁），本批仅生成面收口：
  `tenantMembersInviteTenantUser` 客户端与 `TenantMembersInviteTenantUserBody` /
  `TenantMember` / `TenantMemberView` 模型删除（orval 面对齐 shared 契约）；
  `AuthorizeCodeRequest.scope` 生成面改必填（@minLength 1，与 zod 手写面同形）。
  树镜像 I06/I07 废弃提案预置（approved=false，待人 --approve）。门禁全绿。
  兄弟仓同步清单：flutter 8fbc684 / react / vue（同批回放随推）。
- fix(M00.F04.I03 PUT role-menus 无效 menuId 500→400，2026-12-08 人裁②)：menuIds
  形状合法（UUID）但 sys_menu 无此行时，此前直插 sys_role_menu 撞 FK 23503 裸 500
  （catch 仅识别 tenant guard，其余 throw）——springboot GlobalExceptionHandler 本就
  把约束冲突统一 400，本仓是四后端孤例。修=PUT 写路径前置显式存在性校验（select
  sys_menu inArray 差集），缺失项 → 400 `MENU_NOT_FOUND`（message 回报缺失 id 明细），
  不触达写路径；空 menuIds（清空授权）不触发校验照常 200。TDD 红证 2026-12-08T11:26
  L4 实录（phase lock 红进绿出）；新增 tests/integration/role-menus-set.test.ts 3 例
  （400 不落写 / 全存在 200 / 空集 200）。CT 同批补 live 断言（硬规则 §2）：
  contract-test `tenant-role-menus-write.test.ts` 新 describe 钉 nextjs 未知 menuId
  → 400（live 双靶 6/6 绿实测）。兄弟仓同步清单：无（其余后端行为未钉不入 CT 断言
  面，各自补齐 400 后再扩入——springboot 已天然 400 候选首扩）。

- chore(cors): SAAS_CORS_ALLOWED_ORIGINS 白名单补 saas-angular origin（2026-12-07 补录，
  实改 0f230b9 同日；angular 进切换器七栈注册表前置件）——deploy 脚本三处（bootstrap
  printf 初值 / append_if_missing 缺省值 / origin 级 reconcile loop）补
  `https://saas-angular.xiangru.uk`。存量 env-file 老白名单由 reconcile loop 自愈补齐，
  随下次本仓 tag deploy 生效。零代码面改动。**补录注记：实改时漏记本 CHANGELOG（回放
  纪律 2026-11-04 用户定），同步总账实锤后补**。兄弟仓同步清单：saas-rails（ba95164）/
  saas-springboot（da4fd1e）/ saas-fastapi（1336c47）/ saas-go（c9ace8f）同批同款、
  saas-aspnetcore（3fb13e1 附带）、saas-laravel（ACAO=* 免改）、saas-angular（9a7b71d 注册表）。

- refactor(页面单标题收口第二批·扩展 2026-12-06 人裁)：① admin/clients
  「应用列表 (N)」CardTitle 撤除（第四处，页头 应用维护）——CardHeader 整块
  退役，import 收窄；② tenants 双标题退役——PageHeader description（管理
  SaaS 平台上的所有租户账号 + ·已选中 ACME Corp(acme)）与「租户列表 (N)」
  CardTitle 整撤，selectedKey 兜底链退役（选中态由行高亮承载）。顶栏 whoami
  徽标本仓无此件（nextjs 无徽标，豁免）；M01.F01.I01 L5 UI 锚由
  src/app/api/v1/me/route.ts `// @entry` 注释锚承载不动。
  钉面：client-list「无卡片级复述标题」/ tenant-list「无复述副标题与卡片级
  标题」与两条 (acme) 复述翻转。红先：L4 红证 2026-12-06T14:50
  4 failed | 11 passed 实录（phase lock 红进绿出）；修复后两文件 15/15 绿，
  全量门 L0-L5 exit 0。angular fed4dfe / react cfb1b8f 同批已推；vue 同款卡
  M01.F01.I01 树退回人批（提案 .state/tree-change.json 已落，--approve 待人）。

- refactor(卡片级复述标题退役 2026-12-06 人裁，页面单标题收口第二批)：
  members「租户成员列表 (N)」/ roles「角色列表 (N)」/ applications
  「租户应用列表 (N)」三页 CardTitle+CardHeader 整块撤除（CardHeader 仅承载
  该标题；CardHeader/CardTitle import 随之清理）——页头 h1 已承载标题，
  卡片级复述是第二标题（2026-12-06 截图人工复核实锤；本仓为正源，人裁裁定
  即批）。钉面翻转：user-list 断言不含 租户成员列表；ta 断言不含
  租户应用列表（旧名双禁保留）；role-list 新增「无卡片级复述标题」钉面。
  红先：L4 红证 2026-12-06T14:18 3 failed | 17 passed 实录（phase lock
  红进绿出正门）；修复后三文件 20/20 绿，全量门 L0-L5 exit 0。
  **admin/clients「应用列表 (N)」（页头 应用维护）同款第四处不在本批
  scope**——同步清单报人裁。镜像已回放：angular 2a2e077 / vue 2ecdae8 /
  react 7949c3f。
- refactor(页面单标题 2026-12-06 人裁)：租户上下文复述副标题退役——
  roles/members/applications 三页 PageHeader `description=\`${tenantLabel} 的…\``
  （角色矩阵/所有成员/应用订阅）整行撤除，顶栏租户切换器已承载该信息；
  tenantQ→tenant→tenantLabel 取名链与 useAdminTenantsGetTenant import 随之整链退役。
  范围裁定：只撤「租户上下文复述」三件套；页面职责说明类（tenants 页
  「管理 SaaS 平台上的所有租户账号·已选中…」，2026-11-04 反馈功能）与实体上下文类
  （授权页「角色 X（code）」）保留。红先：三页 spec 各加「页面单标题」钉面
  （queryByText(/的角色矩阵|的所有成员|的应用订阅/) 为 null，L4 红证 2026-12-06T12:29
  3 failed 实录，phase lock 正门红进绿出）；修复后 19/19 绿，全量门 L0-L5 exit 0。
  同步清单：react / vue / angular 三仓同款三页镜像（描述行形状逐仓适配）。

- fix(seed-db DATABASE_URL 兜底退役 2026-12-06 人批收账①)：scripts/seed-db.mjs
  `DATABASE_URL` 改单源必填（`process.env.DATABASE_URL` 直取，CLI 缺键即
  `[seed-db] ERROR: DATABASE_URL 未设置` exit 1）——原 `?? localhost:54321/saas_dev`
  兜底默认违反禁 env 兜底纪律（suite CLAUDE.md §2），且正是 main-guard 批 CI 假红的
  放大器 + 本机 gate 顺带重灌 saas_dev 副作用同源。prod 面不受影响
  （deploy/docker-entrypoint.sh 16-19 行已先行 fail-fast）。红先：护栏钉
  tests/seed-db-no-fallback.test.ts（静态钉：兜底形状禁现 + fail-fast 文案点名键，
  L4 红证 2026-12-06T10:42）后实现；shared scripts/seed-db.mjs 正本本就 fail-fast，
  本仓私有副本对齐。挂账核销：main-guard 批「兜底 vs 纪律张力」项随本条关闭。
- fix(seed-db main-guard 2026-12-06)：scripts/seed-db.mjs 加 `if (isMain) try` 守卫——tests/tenant-status-mapping.test.ts（ADR-0057 批新文件）为钉 tenantStatusToSmallint 纯函数直接 import 本脚本，而脚本顶层直跑灌库且 DATABASE_URL 有 `?? localhost:54321/saas_dev` 兜底默认 → CI（无 54321）ECONNREFUSED → process.exit(1)（run 47581956791 实锤，first CI for fda96b9 批）；本地绿是本机 54321 真存在且每次 gate 顺带重灌 saas_dev（副作用实锤）。guard 后 import 零副作用、纯函数可测、CLI 直跑行为不变（打假库验证仍走连接错误路径）。挂账：seed-db.mjs 的 DATABASE_URL 兜底默认与禁 env 兜底纪律（suite CLAUDE.md §2）张力另批人裁（react 仓 global-setup readDbUrl 已 fail-fast 同款先例）。
- fix(role-menu-grant 覆盖式初始化 2026-12-06 人裁 bug 修复)：页面侧 dirty 守卫——用户勾选/清空后 grant 数据（重）到达不再冲掉编辑（正源本仓，react 仓镜像同批）。红证=桩环境点击引发的重渲染即冲回（`expected '保存 (1)' to be '保存 (0)'`，L4 红证 2026-12-06T07:10）；CI run 47539099788（react 仓）超时例=本缺陷时序形态。测试侧钉面用例「清空后授权数据（重）到达不冲掉用户清空」同批落地。
- fix(tenant 两态正典 2026-12-05 人裁，suite ADR-0057)：admin/tenants 两路由
  （route.ts + [id]/route.ts）读写两侧切 `@/lib/status` 新增
  `tenantStatusFromSmallint/tenantStatusToSmallint`（1=active / 0=suspended，
  非 1 即停用）——私有 2=suspended 映射退役（与 shared 灌库 initech=3 错位，
  停用租户线上呈启用，react 镜像批终审引信；全家族两态收敛批）。红先：
  tests/tenant-status-mapping.test.ts（L4 FAIL 实录 19:56:05）后实现。
  兄弟仓同步清单：shared / contract-test / springboot / fastapi / rails /
  laravel / aspnetcore / django 同批。
- fix(src/seeds 漂移同步 2026-12-03)：`src/seeds/` 四文件（manifest/oauth_client/sys_menu/sys_role_menu）从 shared seeds 重新同步——shared 2026-11-18 批（dfd7f09 加「样品界面」菜单 910000000028、sys_menu 41→42、role_menu 授权随动、oauth_client 描述微调）未回放本仓打包副本。背景：src/seeds 是 prod 镜像首启灌库的打包面（Dockerfile COPY，镜像内无 shared sibling），无自动同步工具，手工回放漂了一批；saas_prod 演示库刷新（2026-12-03）经 src/seeds 面灌出 41 菜单旧态后同批收口。纪律（2026-12-03 人批）：**shared seeds 变更须同批回放 src/seeds**；同步脚本化另批人批（scripts/ 通道）。
- chore(REQ-2026-038 收官批 2026-12-02)：①邀请链退役 I42/I43 CT 同批同步——contract-test `tenant-members-write-2.test.ts` 比对收窄 targets 去 nextjs（shared 契约 invitations op 退役挂账另批走人批正门，ADR-0029）；②`gen-shared` 刷 marker 至 shared 5012195（f847c28 admin-users 契约补登 + SysUser.password optional 的消费侧对齐，五仓 marker 收敛批成员）。
- chore(rename): 系统显示名统一（suite 全家族批）——「实验室管理系统」→「建筑工程实验室管理系统」；「身份平台」名称位（标题/品牌/包描述/UI 标签）→「SaaS 多租户多应用身份平台」，行文短称保留。同批兄弟仓同节奏提交。
  — 2026-11-04

### Refactored — 批 24 simplify（2026-11-07，/simplify 四路审查复用/简化/效率/高度，门禁 L0-L5 全绿 exit 0）

**源码面**

- **StatusBadge 默认文案翻正**：`LABEL_ZH` active→启用 / suspended→停用（此前默认 活跃/已暂停 零消费，四页面全靠 labels 传同一份 map）——租户页 `TENANT_STATUS_LABELS`、应用页 `CLIENT_STATUS_LABELS`、平台用户页 `STATUS_LABELS` 全删；成员页 7 键全同值 map 收敛为 status 归一（非 active 一律 disabled）+ `labels={{disabled:"停用"}}`。
- **菜单页父菜单下拉收敛**：`tree-table.tsx` 新增 `parentMenuOptions(rows, excludeId?)`（顶级占位 + 树形缩进项 + 自身排除），新建/编辑/移动三处同形 option 数组收敛；**顺手修掉批 22 残影**——FIELDS 死 `parentId` 条目（`options:[]`）+ 弹窗显式追加同名 select = 新建弹窗渲染两个父菜单控件（React 重复 key），现 FIELDS 不含 parentId、三弹窗统一 `makeParentMenuField()`。
- **members POST 复用分支回真值**：命中既有 sys_user 只 select id、响应回请求字面量 + nowIso 伪造时间戳（email 命中而 username 不同时连 username 都是编的）→ 整行 select，回真实 username/email/createdAt/updatedAt（status 固定 active 仍成立=新挂成员行 status 1）。
- **admin/users 路由**：count 与 items 两独立查询 `Promise.all` 并行（省一串行往返）；私有 `statusFromSmallint`（全仓第 7 份副本）上收 `src/lib/status.ts#sysUserStatusFromSmallint`（唯一正本含 2=invited，其余 6 份旧副本随触碰收敛）。
- **成员页搜索防抖**：`useDeferredValue(searchQuery)`——逐键更新 queryKey = 每键一次 listSysUsers 请求；无效 `useMemo`（users 每渲染新数组永不命中）删除改直算。
- **app-switcher barrel 切真源**：`@/api/endpoints` → `@/api/endpoints/admin-clients/admin-clients`（ADR-0012 死桩 shadow 纪律；barrel 不跟进新 tag）。
- **app-shell**：`SUB_PATH_LABEL` 纯别名删除；**admin/users 页**裸 input 换 ui `Input`；members 路由/页死注释（指向已删 invitations 路由、与 EDIT_FIELDS 矛盾的 invited 说明）清理。

**测试面**

- `tests/state-helpers.tsx` 新增共享桩 `queryResult` / `mutStub` / `openDropdownMenu`，7 个测试文件局部复制删除（user-list 的 mutStub 定制捕获版保留）；`scrollIntoView` polyfill 收进 `tests/setup.ts`（与 ResizeObserver 同居）；app-switch 测试补真源 tag 模块 mock（组件切真源后 barrel 全局桩不再覆盖它）。
- 全量 149 passed + 5 skipped（数量与批 23 持平，均为等价重构）。

**审查后跳过项（记录在案）**

- drizzle `@/db` 链式桩 7 处复制（3 个新测试文件形状趋同）——抽共享 `mockDb()` 是较大测试基建重构，各文件「表名锚」测试已防桩烂，另批议。
- 分页 clamp 第 5 份副本——其余 4 份在 diff 外，全量收敛超本批范围。
- `PATH_SEGMENT_LABELS` 派生机器（占位 tenantId 构造 nav 再提 label）——有 breadcrumb 测试钉住，taste call 不动。
- clientSecret 前端 `sec-<random>` 生成——正解=后端生成一次性返回，需改 shared 契约（人批域），跨仓候选挂起。
- members POST 处理器内联（不抽 lib）——唯一调用方，抽了反而多一层；SSO JIT 等第二消费者出现再抽。
- breadcrumb 跳段规则位置特判——小且已注释，通用化（无 label 段=参数段）属重写，不动。

### Fixed — 租户管理页三处人工测试反馈（2026-11-04 人工测试，TDD：3 红测试先取证再修）

1. **编辑租户 Code 不可编辑**（tenantKey 是身份字段，创建后不可改）
   - `src/components/app/crud-dialog.tsx`：`FieldDef` 增 `disabled?: boolean`，Input/Textarea/Select 控件透传 `disabled`；三处控件补 `data-testid="crud-field-<name>"`（测试锚）。
   - `src/app/tenants/page.tsx`：新增 `EDIT_FIELDS`（tenantKey disabled），编辑弹窗 `fields={EDIT_FIELDS}`；新建弹窗仍用 `FIELDS` 可填 Code。
2. **租户列表状态徽章统一两态**：`active→启用`、`suspended→暂停`（不再显示 活跃/已暂停）
   - `src/components/app/status-badge.tsx`：`StatusBadge` 增可选 `labels?: Partial<Record<Status,string>>` 覆盖默认文案（用户/成员等其余页面不受影响）。
   - `src/app/tenants/page.tsx`：列表徽章传 `TENANT_STATUS_LABELS = { active: "启用", suspended: "暂停" }`（与新建/编辑表单下拉文案一致）。
3. **「已选中」显示 tenantKey**：`已选中 ACME Corp(00000000)` → `ACME Corp(acme)`
   - `src/state/selection-context.tsx`：`Selection` 增可选 `key?: string`（旧 localStorage 条目缺省，消费侧 `?? id.slice(0,8)` 兜底）。
   - `src/app/tenants/page.tsx`：`setSelectedTenant` 带 `key: t.tenantKey`；头部渲染 `(key)` 兜底 UUID 前缀。
   - 测试：`tests/integration/tenant-list.test.tsx` +3 例（徽章两态断言/编辑 Code 禁用/选中展示 acme），用 fireEvent（@testing-library/user-event 本仓未装，勿再引）。
   - 门禁：L0-L5 全绿 exit 0；全量测试 94 passed + 5 skipped。

   **兄弟仓同步清单（同批反馈很可能各前端同病）**：vue / react / angular 租户管理页同款三处（编辑弹窗 Code 可编辑、状态徽章文案、已选中 UUID 前缀）——同步时逐仓 grep 租户页（vue `TenantsPage`/react `tenants` 页/angular `tenants-page`）核实后回放；shared 契约无涉（纯前端展示面）。

4. **应用订阅列表列序与列宽**（同日第二笔人工测试反馈）
   - `src/app/tenants/[tenantId]/applications/page.tsx`：表头与行体列序 `应用名称|Client ID|…` → `Client ID|应用名称|…`；Client ID `w-44`、状态 `w-20`、到期时间 `w-28` 定宽，应用名称不定宽吃剩余。
   - 测试：`tests/integration/tenant-applications-list.test.tsx` +1 例（columnheader 顺序断言 + 定宽 class 断言），红→绿。门禁 L0-L5 全绿 exit 0。
   - 兄弟仓同步：同款订阅列表页 vue/react/angular 若存在同列序，一并回放。
5. **租户列表表头与列宽**（同日第三笔人工测试反馈）
   - `src/app/tenants/page.tsx`：表头 `Code` → `代码`；代码 `w-32`、状态 `w-20` 定宽，名称不定宽吃剩余（勾选列 `w-12` 不变）。
   - 测试：`tests/integration/tenant-list.test.tsx` +1 例（columnheader 顺序 + 定宽断言），红→绿。门禁 L0-L5 全绿 exit 0；全量 96 passed + 5 skipped。
   - 兄弟仓同步：vue/react/angular 租户列表页同款表头/列宽一并回放。
   - 运维注记：本批起 UI 批次转绿后**主动重启 dev server** 再通知复测（Next dev watcher 漏 agent 外部改盘事件，用户见旧 UI；见记忆 nextjs-dev-watcher-misses-agent-edits）。
6. **文案统一（第四批人工测试反馈）**：成员域全中文
   - `src/app/tenants/[tenantId]/members/page.tsx`：PageHeader 标题 用户管理→租户成员、按钮 创建成员→添加成员（`data-fn=M01.F04.I03` 不变）、卡片标题 用户列表→租户成员列表、行按钮 删除→移除成员、ConfirmDialog 标题/确认文案「移除成员…/移除」、toast 文案（成员已添加/已移除/添加失败/移除失败）、EmptyState（还没有成员/添加第一个成员加入租户）；I06 邀请注释保留（退役注记）。
   - 测试：`tests/integration/user-list.test.tsx` 断言更新（添加成员/租户成员列表/移除成员×3），红→绿。
   - 兄弟仓同步：vue/react/angular 成员页同款文案一并回放。
7. **面包屑段名公共化（第五批）**：`应用`→`租户应用`，段名映射公共
   - `src/components/app/nav-items.tsx`：新增公共导出 `PATH_SEGMENT_LABELS`——由 `buildNavItems` 菜单定义推导（末段非占位符 → label），加/改菜单只动 buildNavItems 一处。
   - `src/components/app/app-shell.tsx`：页内散落 `SUB_PATH_LABEL` 手写字典删除，改引公共映射。
   - 测试：`tests/integration/breadcrumb.test.tsx` 新文件（锚 `getByLabelText("breadcrumb")` 容器断言，避免与侧边栏同名 label 撞多元素），红→绿。
   - 兄弟仓同步：vue/react/angular 面包屑同款段名映射公共化（labels 同源 nav 菜单定义）。
8. **页面标题与菜单名同源（第六批）** + **面包屑去租户名** + **应用下拉框（第七批）** + **下拉只显名称/界面去英文（第八批）** + **登出收进用户菜单（第九批）**
   - 页面标题：`src/app/tenants/page.tsx` 租户管理→**租户维护**；`src/app/admin/clients/page.tsx` 应用管理→**应用维护**；`src/app/tenants/[tenantId]/roles/page.tsx` 角色权限→**租户角色**（菜单管理/租户成员/租户应用本就同名不动）。
   - 面包屑：不再显示租户名——直接 `首页 > 一级菜单 > 二级菜单`（`app-shell.tsx` `useBreadcrumbs` 去掉租户 crumb 与 `useTenantMap`；参数段跳过：`tenants` 后租户段、`clients` 后 clientId 段）。
   - 应用下拉框：新组件 `src/components/app-switcher.tsx`（数据源 `useAdminClientsListClients`，选中态落 `SelectionContext.selectedApp`，localStorage `saas.selected.app` 持久化；纯前端选择不切会话）；头部顺序 = 租户切换器 → 应用切换器。
   - 下拉只显名称：`tenant-switcher.tsx` 下拉项删 tenantKey 代码行（`tenantKeyById` map 删）；`app-switcher.tsx` 项删 clientId。
   - 界面去英文：6 处 label/表头/文案 Code→代码（tenants/roles 表头+弹窗、menus 弹窗、clients 表头）、Client ID→客户端 ID（applications 表头+弹窗、clients 弹窗）、Scopes→授权范围（clients 弹窗）、描述文案（租户创建「代码与名称不可重复」、订阅「客户端 ID」）。
   - 登出收进用户菜单：新组件 `src/components/user-menu.tsx`（触发器=图标+用户名，源 `useMeWhoami`；下拉含登出，`data-fn=M01.F04.I06` 随功能迁移）；`app-shell.tsx` 删独立登出按钮（`data-testid=logout-btn` 不复存在）。
   - 测试基建：`tests/setup.ts` 补 jsdom `ResizeObserver` polyfill（Radix Dialog use-size 依赖，应用维护弹窗测试实证）。
   - 测试（全 TDD 红→绿）：`tenant-list.test.tsx` +2（标题/弹窗代码标签）、`role-list.test.tsx` +2（标题/表头代码）、`client-list.test.tsx` 新文件 +2（标题/弹窗标签）、`tenant-applications-list.test.tsx` 表头断言更新、`tenant-switch.test.tsx` +1（项只显名称；本文件级 mock `meListMyTenants` 覆盖全局空桩）、`app-switch.test.tsx` 新文件 +4（位置序/选项/选中落 localStorage/只显名称）、`user-menu.test.tsx` 新文件 +2（触发器/登出在菜单）、`breadcrumb.test.tsx` 断言更新（无租户名）。全量 112 passed + 5 skipped；门禁 L0-L5 全绿 exit 0。
   - 已选中描述（tenants 页）：旧 localStorage 条目缺 key 时从列表按 id 解析 tenantKey 兜底（不再闪 UUID 前缀）。
   - **兄弟仓同步清单（批 6-9 全量）**：① 页面标题同源（租户维护/应用维护/租户角色）②面包屑 = 首页>一级>二级、无租户名、段名映射公共源=菜单定义 ③应用切换下拉（若产品要）④下拉只显名称 ⑤界面去英文 6 处 ⑥登出收进用户菜单（logout data-fn 迁移）。vue/react/angular 逐仓回放；contract-test 无涉（纯展示面）；L5 data-fn 未变（M01.F04.I06 仍在 DOM，仅位置移动）。
9. **人工测试反馈批 10-15（2026-11-04 下午，全 TDD 红→绿）**
   - **批 10 未登录 bug（真 bug 修复）**：`user-menu.tsx` 读 `useMeWhoami().data.username`，但 CurrentUser 契约**没有 username 字段**（契约漂移坑，同族见 saas /me/menus title-not-name）→ 恒显「未登录」。改读会话 `useTenant().user?.username`；`user-menu.test.tsx` 的 whoami 桩对齐真契约（无 username）取红。
   - **批 11 分配角色只显角色名称**：`members/page.tsx` 角色弹窗选项删 roleCode 拼接，只显 `roleName`；`user-list.test.tsx` 断言弹窗不含 admin/member。
   - **批 12/13 状态两态化**：租户 `暂停→停用`（`TENANT_STATUS_LABELS`）；成员弹窗 status 只提供 启用/停用 两选项（defaultValue active），列表徽章 `MEMBER_STATUS_LABELS` 把 invited/suspended 等存量枚举全归一显示 停用（契约枚举不动，纯展示面收敛）。
   - **批 14 角色下钻面包屑 + 页头描述**：`app-shell.tsx` `useBreadcrumbs` 跳过 roles 后 roleId 段与 menus 段（`首页 > 租户角色` 到头；admin/clients 的 menus 段不受影响——条件限定 `segments[i-2]==="roles"`）；`roles/[roleId]/menus/page.tsx` 页头描述 `租户 ACME Corp（acme） / 角色 00000000` → `角色 角色名称（代码）`（`useTenantRolesGetSysRole` 取真源，tenant 查询删除）。
   - **批 15 菜单授权单应用 + 树形**：授权页重构——原逐 app 平铺 Card（全量菜单一次渲染）→ 应用下拉选择器（`data-testid=role-grant-app-select`，默认第一个应用）+ 只拉选中的应用菜单 + `buildTree`/`TreeTable` 树形渲染（depth 缩进/展开折叠；行 `data-testid=menu-grant-row data-depth`）。grant/save/清空逻辑不变（menuIds 仍是角色级全量集合）。
   - **页面健壮性副产品**：`grantQ.data` effect 改内容比较守卫——hook 桩每渲染给新引用时直接 `setGranted(new Set)` 会无限重渲染（jsdom 堆爆实证）。
   - 测试（全 TDD 红→绿）：`breadcrumb.test.tsx` +1（角色下钻段断言）、`role-menu-grant.test.tsx` 新文件 +5（描述/单应用/树形/切应用/勾选）。全量 122 passed + 5 skipped。
   - **测试基建坑（下会话必读）**：setup.ts 的 react `use` 桩是恒等函数不拆 Promise——页面测试的 `params` 必须传**已解析对象**（`await Promise.resolve({...})` 或字面量），传 Promise 得 undefined（本批 role-menu-grant 首版踩坑）；orval hook 桩形状=queryResult(AxiosResponse)，载荷在 `data.data`，多包一层 = 字段恒 undefined。
   - **兄弟仓同步清单**：①分配角色只显名称（vue/react/angular 成员页）②状态两态文案（租户/成员）③角色下钻面包屑+描述 ④授权页单应用+树形（各栈 tree 组件等价物）⑤grantQ effect 内容守卫（同款 useEffect set(new Set) 模式全查）。contract-test 无涉（纯展示面，data-fn 未动）。
10. **createTenantUser 重建即复用语义（批 16，2026-11-05 人工测试反馈 + 人裁，家族级行为变更）**

- **现象**：移除成员 carol 后再添加 carol/carol@acme.io → 500「添加失败」。根因：DELETE 成员只删 tenant_member（sys_user 跨租户共享是 2026-09-09 pivot 既定设计），POST 无条件 INSERT sys_user → 撞全局唯一索引 uk_sys_user_username/email（23505）→ 未捕获 → 500。四个后端同病（语义契约未定义）。
- **人裁方向（2026-11-05，AskUserQuestion 三选一）**：重建即复用——username/email 命中既有 sys_user 时**不插新行**，直接建 tenant_member 挂上去（body.password 忽略，原口令与 user id 保留）；同租户已是成员 → 409 ALREADY_MEMBER；username/email 分属不同用户 → 409 USER_CONFLICT 不猜；**不存在 → 原路径插新行**（人补确认）。
- 实现：`src/app/api/v1/tenants/[tenantId]/members/route.ts` POST 前置 matched 查询（or username/email，limit 2 区分单命中/双命中）。
- 本仓测试：`tests/integration/members-create-relink.test.ts` 新文件 +5（复用不插新行/ALREADY_MEMBER/双命中不猜/原路径/表名锚；mock @/db+tenant-guard 直调 handler，node 环境）。红→绿 5/5。
- **contract-test 同 commit 同步**（suite 硬规则 §2）：`tests/tenant-members-relink.test.ts` 新文件——live 四方断言 ①移除后重加 → 201 且 user id 不变 ②在册重复 POST → 409 ALREADY_MEMBER。挂在 I19 op 语义下（未新铸 M96 ID，铸新 ID 走树审批另批）。**其余后端同步前此文件对其红**（可执行规格先行）。
- **shared tsp 欠账**：createTenantUser 重复语义 @doc 未补（改 shared 描述=全消费仓生成物漂移，走人批另批；契约测试已是可执行规格）。
- **兄弟仓同步清单（后端语义变更，全部要回放）**：aspnetcore / springboot / rails / fastapi / kotlin(ktor) / laravel / go / django 的 createTenantUser 同款重建即复用 + 两类 409（ALREADY_MEMBER / USER_CONFLICT）；前端仓无涉（错误 toast 走 toApiError 透传 message）。shared contract-test 仓已随本批同步。

11. **添加成员 400 修复——UI 表单补初始密码字段（批 17，2026-11-05 人工测试反馈）**

- **现象**：批 16 后复测仍失败，400。根因不在后端：UI「添加成员」表单只有 用户名/邮箱/状态，而契约 CreateUserBody 要求 `password`（min8 max256）→ zod 400 BAD_REQUEST。UI 从未传过 password（此前种子用户掩盖了这一点——加新用户本就会 400）。
- 实现：`crud-dialog.tsx` FieldDef type 联合加 `"password"`（默认分支 `<Input type={type}>` 直通，零额外渲染代码）；`members/page.tsx` FIELDS 加 `初始密码`（password/required/至少 8 位）；EDIT_FIELDS 同时排除 password（契约 PATCH 仅 email，密码变更不走本页）。
- 测试：`user-list.test.tsx` +1（弹窗含 crud-field-password 且 type=password、文案 初始密码），红→绿。
- **兄弟仓同步清单**：vue/react/angular（及各端）成员创建表单同补密码字段——契约 CreateUserRequest.password 必填，缺字段的创建表单全是 400。（**批 18 起本清单作废**：产品方向改「不创建用户」，见下条）

12. **添加成员改「搜索选人不建用户」（批 18，2026-11-05 人工测试反馈 + 人裁两问：模糊搜索端点 + 搜索下拉选人 UI）**

- **产品语义**：添加成员 = 选择不在成员中的平台已有用户（username/email 模糊查找），**本页不再创建 sys_user 行**；批 17 的初始密码字段随之删除。命中既有用户仍走批 16 重建即复用语义（只建 tenant_member）。
- **shared 契约**（人裁后已改，openapi 重算）：`tsp/routes/admin-users.tsp` 新文件——`listSysUsers(@query query?, @query page?, @query pageSize?): Page<SysUser>`（@doc 挂 op 级：contains 大小写不敏感、page 0 基）；`main.tsp` 加 import；`tsp/models/sys-user.tsp` `CreateSysUserRequest.password` → **optional**（复用路径无密码可传；创建新用户仍必填由后端校验，@doc 注记）。`npm run lint` 绿 + openapi 重算。
- 本仓生成物：`bash scripts/gen-shared.sh` 绿 → `src/api/endpoints/admin-users/admin-users.ts`（`adminUsersListSysUsers` + `useAdminUsersListSysUsers`）。
- **后端**：`src/app/api/v1/admin/users/route.ts` 新文件（GET 模糊搜索：`ilike` contains username/email、Page 信封 {items,page,pageSize,total}、status smallint→字符串映射、`verifyPathTenant(null)` 平台级守卫、响应无 password 字段）；`members/route.ts` zod `password` 改 optional + 创建新用户路径显式守卫（无命中且缺 password → 400 "password is required when creating a new user"）。
- **前端**：`members/page.tsx` 创建 CrudDialog → 搜索选人 Dialog（`data-testid=member-search-input` 占位「输入用户名或邮箱搜索」、候选 `member-search-option[<id>]` username+email、已在租户置灰标「已在租户中」（username/email 小写集合比对）、确认 `member-pick-confirm` 提交仅 {username, email} 无 password/status）；FIELDS 删除（EDIT_FIELDS 独立定义 email+status 不变）。
- 本仓测试（TDD 红→绿）：`admin-users-search.test.ts` 新文件 +4（Page 信封与 status 映射与无 password/query 收 where/平台守卫/表名锚）、`members-create-relink.test.ts` +2（无 password 命中 → 201 复用；无 password 无命中 → 400）、`user-list.test.tsx` 批 17 密码测试替换为 picker 3 例（搜索框无表单字段/候选+已在租户置灰/提交仅 username+email）。全量 136 passed + 5 skipped；门禁 L0-L5 全绿 exit 0。
- **contract-test 同 commit 同步**（硬规则 §2）：`tests/admin-users-search.test.ts` 新文件——live 每目标两断言（query 命中自建用户 + items 无 password；无 password 命中复用 201 同 id + 无命中 400）。**其余后端同步前此文件对其红**。
- **树欠账**：listSysUsers 新 op 未挂 fn-ID（挂树=人批另批；路由注记挂 M01.F04.I03 语义下）。
- **兄弟仓同步清单（契约变更，量大）**：①shared 仓 openapi 已重算——全消费仓须重跑 gen-shared（生成物含 admin-users 组与 CreateSysUserRequest.password optional）；②八后端（aspnetcore/springboot/rails/fastapi/kotlin/laravel/go/django）实现 GET /admin/users listSysUsers + createTenantUser password 可缺省（创建新用户路径仍必填 400）；③各前端成员页「添加成员」改搜索选人 UI（数据源 admin/users，不再创建用户）；④contract-test `tests/admin-users-search.test.ts` 已随本批提交。

13. **角色菜单授权页去掉「选择应用」（批 19，2026-11-07 人工测试反馈）**

- **产品语义**：授权页不再按应用过滤——选择应用下拉删除，一次拉全部应用的菜单合成一棵树（`Promise.all` 逐 app `clientMenusListSysMenus` 后 flatMap，queryKey 含全部 clientId）；授权集合本就是角色级全量 menuIds，保存语义不变。卡片标题 选择应用→全部应用菜单。
- 实现：`src/app/tenants/[tenantId]/roles/[roleId]/menus/page.tsx`——`pickedApp`/`currentAppCode` state 删、select 删、空态文案 该应用暂无菜单→暂无菜单。
- 测试：`role-menu-grant.test.tsx` 批 15 两条重构（单应用/切应用 → 合树 4 行无选择器 + ERP菜单独立根 depth 0）；mock 数据 ERP 根 sortOrder 1→2（buildTree 根排序 tie 不确定，sortOrder 区分——多应用合树时各应用根 sortOrder 值域真实数据须错开，无则渲染顺序不稳定）。全量 136 passed + 5 skipped；门禁 L0-L5 全绿 exit 0。
- **兄弟仓同步清单**：vue/react/angular（及各端）角色菜单授权页同款「选择应用」过滤一并移除（数据源改全量菜单合树）；contract-test 无涉（纯前端展示面，data-fn 未动）。（**批 20 起本清单修正**：不是合树，是跟随头部应用切换器，见下条）

14. **角色菜单授权页跟随头部应用切换器（批 20，2026-11-07 人工测试反馈二连）**

- **产品语义**：批 19 理解偏了——不是显示全部应用合树，而是显示**当前应用**（头部应用切换器选中项，`useSelection().selectedApp`，其 id 即 clientId）的菜单；另「当前授权摘要」卡片删除（勾选数已在保存按钮上）。
- 实现：`roles/[roleId]/menus/page.tsx`——`useAdminClientsListClients`/apps 数组删除，`useSelection` 接入，menusQ 单应用拉取（queryKey 含 selectedApp.id，切换应用即刷新）；卡片标题 全部应用菜单→当前应用菜单（+应用名+N 项）；摘要卡片整卡删除。
- 测试：`role-menu-grant.test.tsx` 批 19 两条重构（合树 → 只显当前应用 3 行无摘要卡；跨应用根 → localStorage 预置 `saas.selected.app=erp` 断言跟随切换器显示 ERP 菜单）。全量 136 passed + 5 skipped；门禁 L0-L5 全绿 exit 0。
- **兄弟仓同步清单**：vue/react/angular（及各端）角色菜单授权页数据源=应用切换器当前选中项（不是页内下拉、不是全量合树），勾选摘要卡删除；contract-test 无涉（纯前端展示面）。

15. **功能树全量 GA + 用户管理菜单/页（批 21，2026-11-07 人裁指令「function-tree 打算让全部上线，请处理。另外增加用户管理菜单，放到租户管理前面」）**

- **功能树 GA（REQ-2026-038）**：mirror 13 行 开发中→已上线（--apply 免批 GA 翻转凭 REQ 验收记录）；shared SSOT 15 变更走人批正门（--approve，含同 13 行 GA + M01.F05 新增）——**教训在案**：树写入必须一笔 Edit 落完（hook 逐笔校验 sha，多笔=首笔焚令牌）；首笔事故后重提案重批（提案 summary 留【重提-令牌首笔即焚事故】审计前缀），二批后逐笔落完。全树现 0 数据行「开发中」。
- **新功能 M01.F05 平台用户管理**：shared 人批新增 F05 + F05.I01（用户列表·平台级）；mirror 随后 --apply 镜像登记（reason 须引 REQ-YYYY-NNN，免批校验必带）。
- **页面**：`src/app/admin/users/page.tsx` 新文件（只读列表：搜索框 username/email contains + 表格 用户名/邮箱/状态；数据源 `useAdminUsersListSysUsers`（批 18 op）；状态徽章契约三态 启用/已邀请/已禁用；wrapper 挂 `data-fn=M01.F05.I01`）。
- **导航**：`src/components/app/nav-items.tsx` 新增「用户管理」组（置租户管理组**前面**，UserCog 图标，`to=/admin/users`，fnId=M01.F05.I01）；PATH_SEGMENT_LABELS 自动推导 users 段名（批 7 机制白吃）。
- **L5 UI 入口锚**：whoami（M01.F01.I01）翻已上线后 L5 报「无 UI 入口」——前端消费 2026-11-04 起改走登录会话（user-menu 会话态），API 路由保留；`src/app/api/v1/me/route.ts` 头部补 `// @entry M01.F01.I01` 标准形状锚（非标准写法不识别）。
- 测试（TDD 红→绿）：`admin-users-page.test.tsx` 新文件 +5（行渲染/三态徽章/data-fn/搜索参数透传/只读无写按钮）、`nav-modules.test.tsx` 重构（三组层序 用户管理→租户管理→应用管理 + M01.F05.I01 断言）。全量 141 passed + 5 skipped；门禁 L0-L5 全绿 exit 0。
- 测试坑复证：orval hook 桩载荷在 `data.data`（queryResult 包一层 AxiosResponse.data），本批再踩一次多包一层致列表恒空（批 10 注记同坑）。
- **兄弟仓同步清单**：①各前端仓 mirror 树同批 GA 翻转（各仓 --apply 免批，引 REQ-2026-038）+ M01.F05 镜像登记；②vue/react/angular（及各端）用户管理菜单+页同款回放（菜单置租户管理前、/admin/users 只读列表）；③shared 树已收口（其他仓 mirror 只镜像 shared 现状，无需再动 shared）。contract-test 无涉（listSysUsers live 断言批 18 已挂）。

16. **应用维护/菜单管理四条人工测试反馈（批 22，2026-11-07，全 TDD 红→绿，门禁 L0-L5 全绿 exit 0）**

- **① 编辑应用保存 400**：PATCH 口 zod `status: z.enum(["active","disabled"])` 偏离契约（UpdateOAuthClientRequest.status?: int32），页面按契约发数字 → 400（创建口 union 双收所以创建没事）。修：`admin/clients/[clientId]/route.ts` PATCH 对齐创建口 `z.union([0,1,"active","disabled"])` + 数字落库映射（`typeof status === "number" ? status : …`——原三目把数字 1 也打成 0）。测试 `admin-clients-update.test.ts` 新文件 +3（数字 1/0 落库映射、枚举串兼容）。
- **② 应用列表状态徽章 启用/停用**：`admin/clients/page.tsx` StatusBadge 传 `CLIENT_STATUS_LABELS`（原默认文案 活跃/已暂停）。测试 `client-list.test.tsx` +1（行内徽章与切换按钮同文案 → getAllByText 计数断言）。
- **③ 菜单树类型列 分组/页面/操作**：契约 SysMenuType=directory/menu/button 全链一致，但树单元格渲染旧文案 目录/菜单/按钮（菜单永远落 else 显示「菜单」）。修：`menus/page.tsx` 映射 分组/页面/操作；顺手把谎报的 as cast `"group"|"page"|"action"` 改真（`"directory"|"menu"|"button"`）。测试 `app-menus-page.test.tsx` +1（3 行契约类型逐行断言类型列文本）。
- **④ 父菜单下拉树形显示**：原 label 全角缩进缺失（半角空格被 HTML 折叠）= 平铺「code · 名称」。修：抽公共构造器 `tree-table.tsx#treeOptionLabel`（全角空格 U+3000 缩进 + └─ 引导，顶级平文名，只显名称符合批 8 先例），父菜单下拉三处（新建/编辑/移动）统一换用。**坑在案**：App Router 页面文件禁止具名导出（L3 next 类型门 TS2344），构造器必须放公共模块；radix Select 在 Dialog 内 jsdom 开不了窗（焦点陷阱+pointer-events 锁），下拉文案断言走纯函数 + 弹窗锚存在性，开窗复测归人工。测试 `app-menus-page.test.tsx` +1。
- 测试基建坑：radix SelectTrigger 会镜像一个隐藏原生 `<select>`（同 testid）——getByTestId 撞双元素，按 `tagName==="BUTTON"` 过滤；jsdom 无 `scrollIntoView`（radix 聚焦项要调），beforeAll polyfill。
- **兄弟仓同步清单**：①后端八仓 PATCH status 契约形状自查（数字 int32 必须收——contract-test 若无 PATCH live 断言建议补）；②vue/react/angular（及各端）应用列表徽章 启用/停用、菜单树类型列 分组/页面/操作、父菜单下拉树形缩进同款回放。
- **isFirstParty 幻影字段（问询在案，未动）**：应用表单「一方应用（一方应用对租户可见）」hint 无实现支撑——isFirstParty 不在契约、不在 DB、不在任何逻辑，勾选即被 zod 丢弃；同表单 icon/sortOrder 亦超契约（属 sys_menu 域字段）。待人裁：删三字段 or 补实现（改 shared 契约走人批）。

17. **应用表单幻影字段删除（批 23，2026-11-07 人裁「删掉」，TDD 红→绿，门禁 L0-L5 全绿 exit 0）**

- 删 `admin/clients/page.tsx` 表单三控件：一方应用（isFirstParty，hint「一方应用对租户可见」）/ 图标（icon）/ 排序（sortOrder）——契约（Create/UpdateOAuthClientRequest）、DB（oauth_client 列）、业务逻辑三处全无，提交后被 zod 静默丢弃，界面许诺不存在的能力。
- 同步清 payload 面：toClientInput / onUpdate data / initialValues / AppRow 接口全部移除三字段。**seed fixture（`src/seeds/oauth_client.json`）isFirstParty 数据面遗留未动**（zod 丢弃无害，非 UI 面，另批议）。
- 测试 `client-list.test.tsx` +2（新建/编辑弹窗断言 一方应用/图标/排序 不出现、真实字段 客户端 ID/状态 仍在）。全量 149 passed + 5 skipped。
- **兄弟仓同步清单**：vue/react/angular（及各端）应用表单同删三幻影控件（各端表单若同病）。契约/DB/后端无涉（字段本来就不存在）。

### Removed — M00.F02.I06/I07 邀请链本仓退役（人裁 2026-11-04，范围=仅本仓；invited 状态枚举保留）

- `docs/functions/function-tree.md` L53/L54：I06（邀请成员）、I07（接受邀请）状态 → **已废弃**，备注列记人裁日期与范围。走 `tree_change.py` 正门：提案 `.state/tree-change.json`（废弃=人裁项）→ 人交互式 `--approve` → 才动树。「行不删，号不回收」。
- 删 `src/app/api/v1/tenants/[tenantId]/members/invitations/route.ts` 整文件（-122 行，POST /tenants/{t}/members/invitations 实现）。
- `src/app/tenants/[tenantId]/members/page.tsx`：撤 `@entry M00.F02.I06` 注释、`useTenantMembersInviteTenantUser` import、`INVITE_FIELDS`、`inviteMut`、`inviteOpen` state、`onInvite` 函数、页头「邀请成员」按钮（`data-fn="M00.F02.I06"`）、邀请 `CrudDialog`；EmptyState 文案「邀请第一个用户」→「创建第一个用户」。
- `tests/integration/user-list.test.tsx`：删 mock 表里 `useTenantMembersInviteTenantUser` 条目；测试名「邀请按钮挂 data-fn」→「创建按钮挂 data-fn」（该测试本就断言 M01.F04.I03 创建按钮，原名单错）。
- `.state/trace.json` 重刷（trace_cmd=vitest+TRACE_MAP）：I06/I07 清零。
- **保留不动**：`invited` 状态枚举（tsp/sys-user.tsp、tenant-member.tsp、种子 carol=invited）、orval 生成客户端 `src/api/endpoints/tenant-members/tenant-members.ts` 的 `useTenantMembersInviteTenantUser`（shared 契约未删 op，生成物不手改）、共享契约 tsp `inviteTenantUser` op（其他兄弟仓仍在用）。
- 门禁：L0-L5 全绿 exit 0（113 条软告警为存量）。**已知欠账**：contract-test `tenant-members-write-2.test.ts` I42「四方比对」打活后端，nextjs 端点已删，live 跑 CT 该条对 nextjs 红（405，请求落入 `members/[userId]` 动态路由无 POST handler）。

### 兄弟仓同步清单（待「同步其他仓」指令，照单回放 I06/I07 退役）

> 本仓退役时范围人裁为仅 nextjs。同步=把同样的退役铺到家族其他仓；每仓 mirror 行废弃均需 `tree_change.py --approve` 人批（废弃不在免批三类）。已 grep 核实的挂点：

- **mirror 树**（每仓 `docs/functions/function-tree.md` L53/L54 同位置两行）：I06 已上线→已废弃、I07 规划→已废弃。涉及：react / vue / angular / miniprogram / flutter / react-native / swift / android / harmonyos / aspnetcore / springboot / rails / fastapi / go / kotlin / laravel（draft：逐仓 grep `M00.F02.I0[67]` 定实际行号）。
- **前端邀请 UI**：vue `src/pages/UserListPage.vue`（L10 @entry + L300 邀请按钮 + 邀请弹窗）；angular `src/app/pages/user-list-page.html` L3 邀请按钮（+对应 ts `openInvite`）；react UserListPage 有同款邀请入口（nextjs 页注释「react UserListPage 同款」所指，同步时 grep `invite` 核实）。
- **后端实现**（`POST /tenants/{t}/members/invitations`）：aspnetcore `src/Controllers/Implementation/TenantMembersController.cs`（L19 `@impl M00.F02.I06`）+ `tests/TenantMembersControllerTests.cs` L49 起 I06 测试；springboot `TenantMembersController.java`；rails `app/controllers/tenant_members_controller.rb` + `config/routes.rb`；fastapi `apis/tenant_members_api.py` + `tests/test_tenant_plane.py`；go `internal/impl/api/tenant_members_impl.go` + `tenant_members_feature_test.go` + `route_parity_test.go`；laravel `app/Http/Controllers/TenantMembersController.php` + `routes/api.php` + `tests/Feature/TenantFlowTest.php`；kotlin 实现位同步时 grep `invitation` 核实。
- **contract-test**：`tests/tenant-members-write-2.test.ts` I42 四方比对块（硬规则 §2：端点删与 CT 断言删同 commit）。
- **shared 契约**（最大件，需单独人裁）：`tsp/routes/tenant-members.tsp` L53-60 `inviteTenantUser` op 删除 → 全家族生成物重算（gen-shared FATAL 护栏流程）；若做，各仓生成客户端随 `gen:shared`/orval 重生成而非手改。I07 无 op 无需动契约。
- **不动**：invited 状态枚举与种子（家族约定 2026-09-10 值域含 2=invited）；REQ-2026-024 §2.3 文档章节随家族裁定再定。

### 环境/数据（非代码）

- saas_dev 发现空库（表结构齐、数据 0 行，根因未明）：shared 仓 `DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:54321/saas_dev node scripts/seed-db.mjs` 重灌完成（tenant 3 / oauth_client 4 / sys_user 5 / sys_role 4 / tenant_member 6 / tenant_member_role 6 / tenant_application 3 / sys_menu 42 / sys_role_menu 72；2026-11-25 注：41/70 为种子加 sys_menu 028 行前的旧面，现行种子面 42/72）；live 验证 alice/dev123456+clientId=saas-console 登录通。若复发：先查 pgdata 建库时间戳与 `create-pg-databases.mjs` 执行痕迹（2026-11-25 起 PG log_statement=mod 已装 TRUNCATE 旅行——查 `pgdata/log/postgresql-*.log` 的 `user@db app=` 三元组定性，见记忆 saas-dev-empty-repeat-incident-2026-11-25）。

## [0.7.46] — 2026-08-27

- 初始化台账：Next.js 15 全栈仓（前端 + IdP Route Handlers）。历史变更见 git log 与 `.state/session.json`。
