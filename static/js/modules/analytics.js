import {
  OpenAnalytics,
  OpenEventKeys,
  getClientInfo,
} from "https://unpkg.com/@opensig/open-analytics@0.0.9/dist/open-analytics.mjs";

const COOKIE_AGREED_STATUS = {
  NOT_SIGNED: "0", // 未签署
  ALL_AGREED: "1", // 同意所有cookie
  NECCESSARY_AGREED: "2", // 仅同意必要cookie
  NOT_SHOW_BUT_AGREED: "3", // 不再提示但已同意（仅中文）
};

// 与 cookie-notice.js 对齐：cookie key 按语言区分
const isEn = window.location.pathname.includes("/en/");
const COOKIE_KEY = isEn ? "agreed-cookiepolicy-en" : "agreed-cookiepolicy-zh";

const getUserCookieStatus = () => {
  const cookieVal = document.cookie.match(
    new RegExp(COOKIE_KEY + "=([^;]+)")
  )?.[1];
  if (isEn) {
    const cookieStatusVal = cookieVal?.[0];
    if (cookieStatusVal === COOKIE_AGREED_STATUS.ALL_AGREED) {
      return COOKIE_AGREED_STATUS.ALL_AGREED;
    } else if (cookieStatusVal === COOKIE_AGREED_STATUS.NECCESSARY_AGREED) {
      return COOKIE_AGREED_STATUS.NECCESSARY_AGREED;
    } else {
      return COOKIE_AGREED_STATUS.NOT_SIGNED;
    }
  }
  // 中文：关闭提示（'3'）即视为同意所有cookie
  return cookieVal === COOKIE_AGREED_STATUS.NOT_SHOW_BUT_AGREED
    ? COOKIE_AGREED_STATUS.ALL_AGREED
    : COOKIE_AGREED_STATUS.NOT_SIGNED;
};

const oa = new OpenAnalytics({
  appKey: "openGauss",
  request: (data) => {
    if (getUserCookieStatus() !== COOKIE_AGREED_STATUS.ALL_AGREED) {
      disableOA();
      [
        "oa-openGauss-events",
        "oa-openGauss-client",
        "oa-openGauss-session",
      ].forEach((key) => localStorage.removeItem(key));
      return;
    }
    fetch("/api-dsapi/query/track/opengauss", {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=utf-8",
      },
      body: JSON.stringify(data),
    }).catch(() => ({}));
  },
});

let reportPerfCount = 0;

export const enableOA = () => {
  oa.setHeader(getClientInfo());
  oa.enableReporting(true);
  if (reportPerfCount >= 1) {
    return;
  }
  reportPerfCount++;
  reportPerformance();
};

export const disableOA = () => {
  oa.enableReporting(false);
};

export const reportPV = () => {
  oaReport(OpenEventKeys.PV);
};

export const reportSearch = (data) => {
  oaReport("input", data, "search_docs");
};

export const reportPerformance = () => {
  oaReport(OpenEventKeys.LCP);
  oaReport(OpenEventKeys.INP);
  oaReport(OpenEventKeys.PageBasePerformance);
};

/**
 * @param {string} event 事件名
 * @param {Object | undefined} eventData 上报数据
 * @param {string | undefined} $service service字段取值
 * @param {Object} options options
 */
export const oaReport = (event, eventData, $service = "docs", options) => {
  if (!oa.enabled) {
    return;
  }
  return oa.report(
    event,
    async (...opt) => ({
      $service,
      ...(typeof eventData === "function"
        ? await eventData(...opt)
        : eventData),
    }),
    options
  );
};
