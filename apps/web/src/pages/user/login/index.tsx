import {
  GatewayOutlined,
  LockOutlined,
  MobileOutlined,
  UserOutlined,
  WalletOutlined,
} from '@ant-design/icons';
import {
  LoginForm,
  ProFormCaptcha,
  ProFormCheckbox,
  ProFormText,
} from '@ant-design/pro-components';
import {
  FormattedMessage,
  Helmet,
  SelectLang,
  useIntl,
  useModel,
} from '@umijs/max';
import { Alert, App, ConfigProvider, Tabs, theme } from 'antd';
import { createStyles } from 'antd-style';
import React, { startTransition, useMemo, useState } from 'react';
import { Footer } from '@/components';
import { login } from '@/services/ant-design-pro/api';
import { getFakeCaptcha } from '@/services/ant-design-pro/login';
import Settings, {
  COLOR_PRIMARY,
  COLOR_PRIMARY_HOVER,
} from '../../../../config/defaultSettings';

const PRIMARY = COLOR_PRIMARY;
const PRIMARY_HOVER = COLOR_PRIMARY_HOVER;

/** 日间 / 夜间配色方案 */
const LIGHT = {
  bg: '#f5f5f5',
  card: '#ffffff',
  cardBorder: `${PRIMARY}18`,
  cardShadow: `0 0 40px ${PRIMARY}06, 0 8px 32px rgba(0,0,0,0.08)`,
  glowLine: `${PRIMARY}30`,
  text: '#1f1f1f',
  textSecondary: '#00000073',
  link: '#00000073',
  linkHover: PRIMARY,
  icon: '#00000040',
  iconHover: PRIMARY,
  gridLine: 'rgba(0,0,0,0.04)',
  floatBorder: `${PRIMARY}12`,
};

const DARK = {
  bg: '#000000',
  card: '#141414',
  cardBorder: `${PRIMARY}20`,
  cardShadow: `0 0 40px ${PRIMARY}08, 0 8px 32px rgba(0,0,0,0.4)`,
  glowLine: `${PRIMARY}60`,
  text: '#ffffffd9',
  textSecondary: '#ffffffa6',
  link: '#ffffffa6',
  linkHover: PRIMARY_HOVER,
  icon: '#ffffff40',
  iconHover: PRIMARY_HOVER,
  gridLine: 'rgba(255,255,255,0.02)',
  floatBorder: `${PRIMARY}18`,
};

type ThemeColors = typeof LIGHT;

const useStyles = createStyles(
  (
    _,
    {
      c,
      isDark,
    }: {
      c: ThemeColors;
      isDark: boolean;
    },
  ) => {
    return {
      container: {
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        overflow: 'auto',
        background: c.bg,
        position: 'relative',
        transition: 'background 0.4s ease',
      },
      glowBg: {
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 0,
        background: isDark
          ? `
            radial-gradient(ellipse 60% 50% at 50% -10%, ${PRIMARY}33 0%, transparent 60%),
            radial-gradient(ellipse 40% 30% at 70% 20%, ${PRIMARY}18 0%, transparent 50%)
          `
          : `
            radial-gradient(ellipse 60% 50% at 50% -10%, ${PRIMARY}18 0%, transparent 60%),
            radial-gradient(ellipse 40% 30% at 70% 20%, ${PRIMARY}0a 0%, transparent 50%)
          `,
        transition: 'background 0.4s ease',
      },
      gridOverlay: {
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 0,
        backgroundImage: `
          linear-gradient(${c.gridLine} 1px, transparent 1px),
          linear-gradient(90deg, ${c.gridLine} 1px, transparent 1px)
        `,
        backgroundSize: '60px 60px',
        transition: 'background-image 0.4s ease',
      },
      floatElement: {
        position: 'fixed',
        borderRadius: '50%',
        border: `1px solid ${c.floatBorder}`,
        pointerEvents: 'none',
        zIndex: 0,
        transition: 'border-color 0.4s ease',
      },
      float1: {
        width: 120,
        height: 120,
        top: '15%',
        left: '10%',
        animation: 'loginFloat 8s ease-in-out infinite',
      },
      float2: {
        width: 80,
        height: 80,
        top: '60%',
        right: '15%',
        animation: 'loginFloat 10s ease-in-out infinite reverse',
      },
      float3: {
        width: 60,
        height: 60,
        bottom: '20%',
        left: '20%',
        animation: 'loginFloat 12s ease-in-out infinite',
        borderRadius: '30%',
        transform: 'rotate(45deg)',
      },
      float4: {
        width: 40,
        height: 40,
        top: '30%',
        right: '25%',
        animation: 'loginFloat 7s ease-in-out infinite reverse',
        borderRadius: '25%',
      },
      content: {
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '32px 16px',
        position: 'relative',
        zIndex: 1,
      },
      card: {
        width: '100%',
        maxWidth: 420,
        background: c.card,
        borderRadius: 12,
        border: `1px solid ${c.cardBorder}`,
        padding: '40px 36px 32px',
        position: 'relative',
        boxShadow: c.cardShadow,
        transition: 'all 0.4s ease',
      },
      cardGlowLine: {
        position: 'absolute',
        top: 0,
        left: '10%',
        right: '10%',
        height: 1,
        background: `linear-gradient(90deg, transparent, ${c.glowLine}, transparent)`,
        transition: 'background 0.4s ease',
      },
      logoWrap: {
        textAlign: 'center',
        marginBottom: 32,
      },
      logoIcon: {
        fontSize: 36,
        color: PRIMARY,
        marginBottom: 8,
        display: 'block',
      },
      title: {
        fontSize: 24,
        fontWeight: 700,
        color: c.text,
        margin: 0,
        letterSpacing: 1,
        transition: 'color 0.4s ease',
      },
      subTitle: {
        fontSize: 14,
        color: c.textSecondary,
        marginTop: 8,
        transition: 'color 0.4s ease',
      },
      lang: {
        position: 'fixed',
        top: 16,
        right: 16,
        zIndex: 10,
        width: 42,
        height: 42,
        lineHeight: '42px',
        borderRadius: 6,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        color: c.textSecondary,
        transition: 'all 0.3s',
        '&:hover': {
          backgroundColor: isDark
            ? 'rgba(255,255,255,0.08)'
            : 'rgba(0,0,0,0.06)',
          color: c.text,
        },
      },
      action: {
        marginLeft: 8,
        color: c.icon,
        fontSize: 24,
        verticalAlign: 'middle',
        cursor: 'pointer',
        transition: 'color 0.3s, transform 0.2s',
        '&:hover': {
          color: c.iconHover,
          transform: 'scale(1.1)',
        },
      },
      link: {
        color: c.link,
        transition: 'color 0.3s',
        '&:hover': {
          color: c.linkHover,
        },
      },
      footerWrap: {
        position: 'relative',
        zIndex: 1,
      },
    };
  },
);

/** 读取 defaultSettings.navTheme 决定日夜间 */
function useNavThemeDark() {
  return Settings.navTheme === 'realDark';
}

/* ── 第三方登录图标（Web3 风格） ── */
const ActionIcons: React.FC<{
  styles: ReturnType<typeof useStyles>['styles'];
}> = ({ styles }) => (
  <>
    <WalletOutlined key="WalletOutlined" className={styles.action} />
    <GatewayOutlined key="GatewayOutlined" className={styles.action} />
  </>
);

/* ── 语言切换 ── */
const Lang: React.FC<{
  styles: ReturnType<typeof useStyles>['styles'];
}> = ({ styles }) => (
  <div className={styles.lang} data-lang>
    {SelectLang && <SelectLang />}
  </div>
);

/* ── 错误提示 ── */
const LoginMessage: React.FC<{ content: string }> = ({ content }) => (
  <Alert style={{ marginBottom: 24 }} message={content} type="error" showIcon />
);

/* ── 主页面 ── */
const Login: React.FC = () => {
  const [userLoginState, setUserLoginState] = useState<{
    status?: string;
    type?: string;
  }>({});
  const [type, setType] = useState<string>('account');
  const { initialState, setInitialState } = useModel('@@initialState');
  const { message } = App.useApp();
  const intl = useIntl();

  const isDark = useNavThemeDark();
  const c = isDark ? DARK : LIGHT;
  const { styles } = useStyles({ c, isDark });

  const antdTheme = useMemo(
    () => ({
      algorithm: isDark ? theme.darkAlgorithm : theme.defaultAlgorithm,
      token: {
        colorPrimary: PRIMARY,
        colorBgContainer: c.card,
        colorBgElevated: c.card,
        colorBorder: isDark ? '#ffffff15' : '#0000000f',
        colorBorderSecondary: isDark ? '#ffffff0a' : '#00000006',
        colorText: c.text,
        colorTextSecondary: c.textSecondary,
        colorTextPlaceholder: isDark ? '#ffffff40' : '#00000040',
        colorBgContainerDisabled: isDark ? '#1a1a1a' : '#f5f5f5',
      },
    }),
    [isDark, c],
  );

  /** 防止开放重定向攻击 */
  const getSafeRedirectUrl = (redirect: string | null): string => {
    if (!redirect?.startsWith('/')) return '/';
    if (redirect.startsWith('//')) return '/';
    try {
      const parsed = new URL(redirect, window.location.origin);
      if (parsed.origin !== window.location.origin) return '/';
      return `${parsed.pathname}${parsed.search}${parsed.hash}`;
    } catch {
      return '/';
    }
  };

  const fetchUserInfo = async () => {
    const userInfo = await initialState?.fetchUserInfo?.();
    if (userInfo) {
      startTransition(() => {
        setInitialState((s) => ({ ...s, currentUser: userInfo }));
      });
    }
  };

  const handleSubmit = async (values: API.LoginParams) => {
    try {
      const result = await login({ ...values, type });
      if (result?.token) {
        localStorage.setItem('token', result.token);
        const defaultLoginSuccessMessage = intl.formatMessage({
          id: 'pages.login.success',
          defaultMessage: '登录成功！',
        });
        message.success(defaultLoginSuccessMessage);
        await fetchUserInfo();
        const urlParams = new URL(window.location.href).searchParams;
        const redirectUrl = getSafeRedirectUrl(urlParams.get('redirect'));
        window.location.href = redirectUrl;
        return;
      }
      setUserLoginState({ status: 'error', type });
    } catch (error) {
      const defaultLoginFailureMessage = intl.formatMessage({
        id: 'pages.login.failure',
        defaultMessage: '登录失败，请重试！',
      });
      console.log(error);
      message.error(defaultLoginFailureMessage);
    }
  };

  const { status, type: loginType } = userLoginState;

  return (
    <ConfigProvider theme={antdTheme}>
      <div className={styles.container}>
        {/* 背景层 */}
        <div className={styles.glowBg} />
        <div className={styles.gridOverlay} />

        {/* 浮动装饰 */}
        <div className={`${styles.floatElement} ${styles.float1}`} />
        <div className={`${styles.floatElement} ${styles.float2}`} />
        <div className={`${styles.floatElement} ${styles.float3}`} />
        <div className={`${styles.floatElement} ${styles.float4}`} />

        {/* 全局动画 keyframes */}
        <style>{`
          @keyframes loginFloat {
            0%, 100% { transform: translateY(0px) rotate(0deg); }
            50% { transform: translateY(-20px) rotate(5deg); }
          }
        `}</style>

        <Helmet>
          <title>
            {intl.formatMessage({ id: 'menu.login', defaultMessage: '登录页' })}
            {Settings.title && ` - ${Settings.title}`}
          </title>
        </Helmet>

        <Lang styles={styles} />

        <div className={styles.content}>
          <div className={styles.card}>
            <div className={styles.cardGlowLine} />

            {/* Logo + 标题 */}
            <div className={styles.logoWrap}>
              <h1 className={styles.title}>ZeroSpan</h1>
              <p className={styles.subTitle}>
                {intl.formatMessage({
                  id: 'pages.layouts.userLayout.title',
                  defaultMessage: '跨链桥接平台',
                })}
              </p>
            </div>

            {/* 登录表单 */}
            <LoginForm
              contentStyle={{ width: '100%', minWidth: 0, maxWidth: 'none' }}
              logo={null}
              title={null}
              subTitle={null}
              initialValues={{ autoLogin: true }}
              actions={[
                <FormattedMessage
                  key="loginWith"
                  id="pages.login.loginWith"
                  defaultMessage="其他登录方式"
                />,
                <ActionIcons key="icons" styles={styles} />,
              ]}
              submitter={{
                searchConfig: {
                  submitText: intl.formatMessage({
                    id: 'pages.login.submit',
                    defaultMessage: '登录',
                  }),
                },
                submitButtonProps: {
                  size: 'large',
                  style: {
                    width: '100%',
                    height: 44,
                    borderRadius: 8,
                    fontWeight: 600,
                    fontSize: 16,
                    background: `linear-gradient(135deg, ${PRIMARY}, ${PRIMARY_HOVER})`,
                    border: 'none',
                    boxShadow: `0 4px 16px ${PRIMARY}40`,
                  },
                },
              }}
              onFinish={async (values) => {
                await handleSubmit(values as API.LoginParams);
              }}
            >
              <Tabs
                activeKey={type}
                onChange={setType}
                centered
                items={[
                  {
                    key: 'account',
                    label: intl.formatMessage({
                      id: 'pages.login.accountLogin.tab',
                      defaultMessage: '账户密码登录',
                    }),
                  },
                  {
                    key: 'mobile',
                    label: intl.formatMessage({
                      id: 'pages.login.phoneLogin.tab',
                      defaultMessage: '手机号登录',
                    }),
                  },
                ]}
              />

              {status === 'error' && loginType === 'account' && (
                <LoginMessage
                  content={intl.formatMessage({
                    id: 'pages.login.accountLogin.errorMessage',
                    defaultMessage: '账户或密码错误(admin/ant.design)',
                  })}
                />
              )}
              {type === 'account' && (
                <>
                  <ProFormText
                    name="username"
                    fieldProps={{
                      size: 'large',
                      prefix: <UserOutlined />,
                    }}
                    placeholder={intl.formatMessage({
                      id: 'pages.login.username.placeholder',
                      defaultMessage: '用户名: admin or user',
                    })}
                    rules={[
                      {
                        required: true,
                        message: (
                          <FormattedMessage
                            id="pages.login.username.required"
                            defaultMessage="请输入用户名!"
                          />
                        ),
                      },
                    ]}
                  />
                  <ProFormText.Password
                    name="password"
                    fieldProps={{
                      size: 'large',
                      prefix: <LockOutlined />,
                    }}
                    placeholder={intl.formatMessage({
                      id: 'pages.login.password.placeholder',
                      defaultMessage: '密码: ant.design',
                    })}
                    rules={[
                      {
                        required: true,
                        message: (
                          <FormattedMessage
                            id="pages.login.password.required"
                            defaultMessage="请输入密码！"
                          />
                        ),
                      },
                    ]}
                  />
                </>
              )}

              {status === 'error' && loginType === 'mobile' && (
                <LoginMessage content="验证码错误" />
              )}
              {type === 'mobile' && (
                <>
                  <ProFormText
                    fieldProps={{
                      size: 'large',
                      prefix: <MobileOutlined />,
                    }}
                    name="mobile"
                    placeholder={intl.formatMessage({
                      id: 'pages.login.phoneNumber.placeholder',
                      defaultMessage: '手机号',
                    })}
                    rules={[
                      {
                        required: true,
                        message: (
                          <FormattedMessage
                            id="pages.login.phoneNumber.required"
                            defaultMessage="请输入手机号！"
                          />
                        ),
                      },
                      {
                        pattern: /^1\d{10}$/,
                        message: (
                          <FormattedMessage
                            id="pages.login.phoneNumber.invalid"
                            defaultMessage="手机号格式错误！"
                          />
                        ),
                      },
                    ]}
                  />
                  <ProFormCaptcha
                    fieldProps={{
                      size: 'large',
                      prefix: <LockOutlined />,
                    }}
                    captchaProps={{
                      size: 'large',
                    }}
                    placeholder={intl.formatMessage({
                      id: 'pages.login.captcha.placeholder',
                      defaultMessage: '请输入验证码',
                    })}
                    captchaTextRender={(timing, count) => {
                      if (timing) {
                        return `${count} ${intl.formatMessage({
                          id: 'pages.getCaptchaSecondText',
                          defaultMessage: '获取验证码',
                        })}`;
                      }
                      return intl.formatMessage({
                        id: 'pages.login.phoneLogin.getVerificationCode',
                        defaultMessage: '获取验证码',
                      });
                    }}
                    name="captcha"
                    rules={[
                      {
                        required: true,
                        message: (
                          <FormattedMessage
                            id="pages.login.captcha.required"
                            defaultMessage="请输入验证码！"
                          />
                        ),
                      },
                    ]}
                    onGetCaptcha={async (phone) => {
                      const result = await getFakeCaptcha({ phone });
                      if (!result) return;
                      message.success('获取验证码成功！验证码为：1234');
                    }}
                  />
                </>
              )}
              <div
                style={{
                  marginBottom: 24,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <ProFormCheckbox noStyle name="autoLogin">
                  <FormattedMessage
                    id="pages.login.rememberMe"
                    defaultMessage="自动登录"
                  />
                </ProFormCheckbox>
                <a href="#" className={styles.link}>
                  <FormattedMessage
                    id="pages.login.forgotPassword"
                    defaultMessage="忘记密码"
                  />
                </a>
              </div>
            </LoginForm>
          </div>
        </div>

        <div className={styles.footerWrap}>
          <Footer />
        </div>
      </div>
    </ConfigProvider>
  );
};

export default Login;
