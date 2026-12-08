/**
 * Cookie notice —— 对齐新版文档站（OpenDesignPlus OCookieNotice.vue）的纯 HTML 实现
 * 参考源码：OpenDesignPlus/packages/components/src/components/cookie-notice/OCookieNotice.vue
 *
 * 中英文逻辑差异（与新版组件一致）：
 * - cookie key 按语言区分：agreed-cookiepolicy-zh / agreed-cookiepolicy-en
 * - 状态值：'0' 未签署 | '1' 全部同意 | '2' 仅同意必要 | '3' 不再提示但已同意（仅中文）
 * - 中文：仅一行提示（图标 + 文案 + 关闭按钮），无操作按钮；关闭即写入 '3'，
 *   未签署判定为 cookie !== '3'；'3' 视为全部同意
 * - 英文：标题行 + 描述与按钮行（Accept All / Reject All / Manage Cookies），
 *   未签署判定为 cookie 为空或 '0'；关闭按钮仅隐藏本次提示、不写 cookie；
 *   Manage Cookies 打开弹窗，内含统计分析 Cookie 开关与「保存设置 / 全部接受」
 */
(function () {
  "use strict";

  var pathname = window.location.pathname;
  var isEn = pathname.indexOf("/en/") > -1;
  var isZh = !isEn;

  var NOT_SIGNED = "0";
  var ALL_AGREED = "1";
  var NECCESSARY_AGREED = "2";
  var NOT_SHOW_BUT_AGREED = "3";
  var COOKIE_DOMAIN = ".opengauss.org";
  var COOKIE_KEY = isEn ? "agreed-cookiepolicy-en" : "agreed-cookiepolicy-zh";

  var locale = {
    title: "openGauss Community Respects Your Privacy",
    desc: isEn
      ? 'This site uses cookies from us and our partners to improve your browsing experience and make the site work properly. By clicking "Accept All", you consent to the use of cookies. By clicking "Reject All", you disable the use of unnecessary cookies. You can manage your cookie settings by clicking "Manage Cookies". For more information or to change your cookie settings, please refer to our '
      : "我们使用cookie来确保您的高速浏览体验。继续浏览本站，即表示您同意我们使用cookie。",
    about: isEn ? "About Cookies" : "查看详情",
    cookieHref: "https://opengauss.org" + (isEn ? "/en" : "/zh") + "/cookies/",
    acceptAll: "Accept All",
    rejectAll: "Reject All",
    manage: "Manage Cookies",
    saveSetting: "Save Settings",
    necessaryTitle: "Strictly Necessary Cookies",
    alwaysOn: "Always active",
    necessaryDetail:
      "These cookies are necessary for the site to work properly and cannot be switched off. They are usually only set in response to actions made by you which amount to a request for services, such as logging in or filling in forms. You can set the browser to block these cookies, but that can make parts of the site not work. These cookies do not store any personally identifiable information.",
    analyticsTitle: "Analytics Cookies",
    analyticsDetail:
      "We will use these cookies only with your consent. These cookies help us make improvements by collecting statistics such as the number of visits and traffic sources.",
  };

  var CLOSE_ICON_SVG =
    '<svg viewBox="0 0 24 24" class="cn-svg-icon"><path d="M18.528 5.472a.7.7 0 0 1 .074.903l-.074.087L12.988 12l.006.006-.989.989-.006-.006-5.538 5.54a.7.7 0 0 1-1.064-.903l.074-.087L11.009 12 5.471 6.462l-.074-.087a.7.7 0 0 1 .977-.977l.087.074 5.538 5.539 5.539-5.539a.7.7 0 0 1 .99 0m-3.977 8.089 3.978 3.978.074.087a.7.7 0 0 1-.977.977l-.087-.074-3.978-3.978a.7.7 0 0 1 .99-.99"></path></svg>';

  var ZH_ICON_SVG =
    '<svg xmlns="http://www.w3.org/2000/svg" version="1.1" width="24" height="24" viewBox="0 0 24 24" style="transform: rotate(180deg);">' +
    '<path fill="var(--cn-primary1)" d="M21 12c0 4.971-4.029 9-9 9s-9-4.029-9-9c0-4.971 4.029-9 9-9s9 4.029 9 9z"></path>' +
    '<path fill="#fff" d="M12 9.4c0.552 0 1-0.448 1-1s-0.448-1-1-1c-0.552 0-1 0.448-1 1s0.448 1 1 1zM12.492 10.943c-0.042-0.233-0.246-0.41-0.492-0.41-0.276 0-0.5 0.224-0.5 0.5v5.5l0.008 0.090c0.042 0.233 0.246 0.41 0.492 0.41 0.276 0 0.5-0.224 0.5-0.5v-5.5l-0.008-0.090z"></path>' +
    "</svg>";

  /* ---------------- cookie 读写（与组件实现一致） ---------------- */

  function getCookie(key) {
    var cookie = document.cookie
      .split(";")
      .find(function (row) {
        return row.split("=")[0].trim() === encodeURIComponent(key);
      });
    if (!cookie) {
      return null;
    }
    return decodeURIComponent(cookie.split("=")[1]);
  }

  function setCookie(key, value, days) {
    var maxAge = days ? "; max-age=" + days * 24 * 60 * 60 : "";
    document.cookie =
      encodeURIComponent(key) + "=" + encodeURIComponent(value) + maxAge + "; path=/; domain=" + COOKIE_DOMAIN;
  }

  function removeCookie(key) {
    document.cookie =
      encodeURIComponent(key) +
      "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=" +
      COOKIE_DOMAIN;
  }

  function isNotSigned() {
    if (isZh) {
      return getCookie(COOKIE_KEY) !== NOT_SHOW_BUT_AGREED;
    }
    return (getCookie(COOKIE_KEY) || NOT_SIGNED) === NOT_SIGNED;
  }

  function isAllAgreed() {
    if (isZh) {
      return getCookie(COOKIE_KEY) === NOT_SHOW_BUT_AGREED;
    }
    return getCookie(COOKIE_KEY) === ALL_AGREED;
  }

  /* ---------------- 统计埋点开关（本站原有逻辑） ---------------- */

  function removeCustomCookie(key) {
    document.cookie =
      key +
      "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; domain=" +
      COOKIE_DOMAIN +
      "; path=/";
  }

  function disableOA() {
    import("./modules/analytics.js")
      .then(function (m) {
        m.disableOA();
      })
      .catch(function () {})
      .finally(function () {
        var prefix = "oa-openGauss";
        var keys = [];
        for (var i = 0; i < localStorage.length; i++) {
          var key = localStorage.key(i);
          if (key && key.indexOf(prefix) === 0) {
            keys.push(key);
          }
        }
        keys.forEach(function (k) {
          localStorage.removeItem(k);
        });
      });
  }

  // 移除百度统计相关脚本、storage和cookie
  function removeHM() {
    var scripts = document.querySelectorAll("script.analytics-script");
    scripts.forEach(function (script) {
      script.remove();
    });
    var hm = /^hm/i;
    document.cookie
      .split(";")
      .map(function (c) {
        return c.trim();
      })
      .forEach(function (c) {
        var key = decodeURIComponent(c.split("=")[0]);
        if (hm.test(key)) {
          removeCustomCookie(key);
        }
      });
    [sessionStorage, localStorage].forEach(function (storage) {
      var keys = [];
      for (var i = 0; i < storage.length; i++) {
        var key = storage.key(i);
        if (key && hm.test(key)) {
          keys.push(key);
        }
      }
      keys.forEach(function (key) {
        storage.removeItem(key);
      });
    });
  }

  function enableOA() {
    import("./modules/analytics.js")
      .then(function (m) {
        m.enableOA();
        m.reportPV();
      })
      .catch(function () {});
  }

  function enableHM() {
    // 百度统计
    window._hmt = window._hmt || [];
    var hm = document.createElement("script");
    hm.classList.add("analytics-script");
    hm.src = "https://hm.baidu.com/hm.js?46964f4a20949712c2ce1db681b384d4";
    var s = document.getElementsByTagName("script")[0];
    s.parentNode.insertBefore(hm, s);
  }

  /* ---------------- DOM 构建 ---------------- */

  var noticeEl = null;
  var dlgEl = null;

  function btnHtml(action, label, extraCls) {
    return (
      '<button type="button" class="o-btn o-btn-primary o-btn-medium o-btn-outline o-btn-round-pill' +
      (extraCls ? " " + extraCls : "") +
      '" data-action="' +
      action +
      '">' +
      label +
      "</button>"
    );
  }

  function noticeHtml() {
    var head =
      '<div class="cookie-notice"><div class="cookie-notice-content">' +
      '<div class="cookie-notice-wrap-grid" type="' +
      (isZh ? "zh" : "en") +
      '">';
    if (isZh) {
      // 中文：单行提示 + 关闭
      return (
        head +
        '<div class="cookie-title">' +
        '<span class="cookie-zh-icon">' +
        ZH_ICON_SVG +
        "</span>" +
        '<p class="cookie-zh-title">' +
        locale.desc +
        " <a href=\"" +
        locale.cookieHref +
        '" target="_blank" rel="noopener noreferrer">' +
        locale.about +
        "</a></p>" +
        '<span class="cookie-notice-close">' +
        CLOSE_ICON_SVG +
        "</span>" +
        "</div></div></div></div>"
      );
    }
    // 英文：标题行 + 描述/按钮行
    return (
      head +
      '<div class="cookie-title">' +
      '<p class="cookie-en-title">' +
      locale.title +
      "</p>" +
      '<span class="cookie-notice-close">' +
      CLOSE_ICON_SVG +
      "</span>" +
      "</div>" +
      '<div class="cookie-en-content">' +
      '<p class="cookie-en-desc">' +
      locale.desc +
      '<a href="' +
      locale.cookieHref +
      '" target="_blank" rel="noopener noreferrer">' +
      locale.about +
      "</a>. </p>" +
      '<div class="cookie-notice-right">' +
      btnHtml("accept", locale.acceptAll) +
      btnHtml("reject", locale.rejectAll) +
      btnHtml("manage", locale.manage) +
      "</div></div></div></div></div>"
    );
  }

  function dlgHtml() {
    return (
      '<div class="o-layer-mask"></div>' +
      '<div class="o-dlg-main">' +
      '<div class="o-dlg-header"><span class="cookie-dlg-title">' +
      locale.manage +
      "</span></div>" +
      '<div class="o-dlg-body"><div class="o-dlg-body-content">' +
      '<div class="cookie-dlg-content">' +
      '<div class="content-item">' +
      '<div class="item-header"><span class="item-title">' +
      locale.necessaryTitle +
      '</span><span class="item-extra">' +
      locale.alwaysOn +
      "</span></div>" +
      '<div class="item-detail">' +
      locale.necessaryDetail +
      "</div></div>" +
      '<div class="content-item">' +
      '<div class="item-header"><span class="item-title">' +
      locale.analyticsTitle +
      '</span><span class="item-extra"><input type="checkbox" class="o-switch statistics-switch" aria-label="' +
      locale.analyticsTitle +
      '"></span></div>' +
      '<div class="item-detail">' +
      locale.analyticsDetail +
      "</div></div>" +
      "</div></div></div>" +
      '<div class="o-dlg-footer"><div class="o-dlg-actions">' +
      btnHtml("save", locale.saveSetting, "o-dlg-btn") +
      btnHtml("allow-all", locale.acceptAll, "o-dlg-btn") +
      "</div></div>" +
      '<span class="o-dlg-btn-close">' +
      CLOSE_ICON_SVG +
      "</span>" +
      "</div>"
    );
  }

  /* ---------------- 展示 / 隐藏 / 同意逻辑 ---------------- */

  function showNotice() {
    if (noticeEl) {
      return;
    }
    document.body.insertAdjacentHTML("beforeend", noticeHtml());
    noticeEl = document.querySelector(".cookie-notice");
    noticeEl.addEventListener("click", function (e) {
      var target = e.target.closest ? e.target.closest(".cookie-notice-close, .cookie-notice-right [data-action]") : null;
      if (!target) {
        return;
      }
      if (target.classList.contains("cookie-notice-close")) {
        hideNotice();
        return;
      }
      var action = target.getAttribute("data-action");
      if (action === "accept") {
        acceptAll();
      } else if (action === "reject") {
        rejectAll();
      } else if (action === "manage") {
        openDlg();
      }
    });
  }

  // 隐藏提示；中文下关闭即视为“不再提示但已同意”
  function hideNotice() {
    if (noticeEl) {
      noticeEl.remove();
      noticeEl = null;
    }
    if (isZh && getCookie(COOKIE_KEY) !== NOT_SHOW_BUT_AGREED) {
      setCookie(COOKIE_KEY, NOT_SHOW_BUT_AGREED, 180);
    }
  }

  function acceptAll() {
    removeCookie(COOKIE_KEY);
    setCookie(COOKIE_KEY, ALL_AGREED, 180);
    closeDlg();
    hideNotice();
    enableOA();
    enableHM();
  }

  // 拒绝所有非必要 cookie，即仅同意必要 cookie
  function rejectAll() {
    removeCookie(COOKIE_KEY);
    setCookie(COOKIE_KEY, NECCESSARY_AGREED, 180);
    closeDlg();
    hideNotice();
    disableOA();
    removeHM();
  }

  function applyConsent(val) {
    if (val) {
      acceptAll();
    } else {
      rejectAll();
    }
  }

  function openDlg() {
    if (dlgEl) {
      return;
    }
    dlgEl = document.createElement("div");
    dlgEl.className = "o-layer-dialog";
    dlgEl.innerHTML = dlgHtml();
    document.body.appendChild(dlgEl);
    document.body.classList.add("o-layer-open");
    // 打开弹窗时同步开关为当前同意状态
    var sw = dlgEl.querySelector(".statistics-switch");
    sw.checked = isAllAgreed();
    dlgEl.addEventListener("click", function (e) {
      if (e.target.closest(".o-layer-mask") || e.target.closest(".o-dlg-btn-close")) {
        closeDlg();
        return;
      }
      var btn = e.target.closest(".o-dlg-actions [data-action]");
      if (!btn) {
        return;
      }
      var action = btn.getAttribute("data-action");
      if (action === "save") {
        applyConsent(sw.checked);
      } else if (action === "allow-all") {
        sw.checked = true;
        acceptAll();
      }
    });
  }

  function closeDlg() {
    if (dlgEl) {
      dlgEl.remove();
      dlgEl = null;
      document.body.classList.remove("o-layer-open");
    }
  }

  /* ---------------- 初始化 ---------------- */

  function init() {
    if (isAllAgreed()) {
      enableOA();
      enableHM();
    } else {
      disableOA();
      removeHM();
    }
    if (isNotSigned()) {
      showNotice();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
