import styled from "styled-components";

export const Wrapper = styled.main`
  position: relative;
  width: 100vw;
  height: 100vh;
  min-height: 620px;
  overflow: hidden;
  color: #d7fbff;
  background:
    linear-gradient(rgba(53, 185, 255, 0.07) 1px, transparent 1px),
    linear-gradient(90deg, rgba(53, 185, 255, 0.07) 1px, transparent 1px),
    radial-gradient(circle at 50% 46%, rgba(66, 216, 255, 0.2), transparent 18%),
    radial-gradient(circle at 50% 55%, rgba(0, 102, 255, 0.34), transparent 55%),
    #03102a;
  background-size: 36px 36px, 36px 36px, 100% 100%, auto;

  &::before,
  &::after {
    position: absolute;
    inset: 0;
    pointer-events: none;
    content: "";
  }

  &::before {
    border: 1px solid rgba(111, 226, 255, 0.14);
    box-shadow: inset 0 0 72px rgba(15, 137, 210, 0.2);
  }

  &::after {
    background:
      linear-gradient(180deg, rgba(4, 33, 71, 0.88), transparent 20%, transparent 80%, rgba(4, 33, 71, 0.74)),
      linear-gradient(90deg, rgba(0, 0, 0, 0.22), transparent 24%, transparent 76%, rgba(0, 0, 0, 0.22));
  }

  canvas {
    display: block;
  }

  button {
    min-width: 44px;
    min-height: 44px;
    color: inherit;
    font: inherit;
    letter-spacing: 0;
    cursor: pointer;
  }

  button:focus-visible {
    outline: 2px solid #9ff6ff;
    outline-offset: 3px;
  }

  .map-stage__title {
    position: absolute;
    top: 24px;
    left: 50%;
    z-index: 10;
    width: min(620px, calc(100vw - 48px));
    transform: translateX(-50%);
    text-align: center;
    pointer-events: none;
  }

  .map-stage__title h1 {
    margin: 0;
    color: #e6fdff;
    font-family: "pmzd", "Microsoft YaHei", sans-serif;
    font-size: clamp(22px, 3vw, 42px);
    font-weight: 500;
    line-height: 1.12;
    text-shadow: 0 0 18px rgba(48, 217, 255, 0.68);
  }

  .map-stage__title p {
    margin: 8px 0 0;
    color: rgba(172, 235, 255, 0.72);
    font-size: 13px;
  }

  .map-stage__tabs {
    position: absolute;
    top: 94px;
    left: 50%;
    z-index: 20;
    display: grid;
    grid-template-columns: repeat(3, minmax(88px, 112px));
    gap: 10px;
    transform: translateX(-50%);
  }

  .map-stage__tab,
  .map-stage__control-button,
  .map-stage__view-button {
    border: 1px solid rgba(95, 215, 255, 0.45);
    background: rgba(4, 22, 54, 0.72);
    box-shadow:
      inset 0 0 18px rgba(39, 186, 255, 0.1),
      0 0 12px rgba(0, 200, 255, 0.08);
    clip-path: polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px);
    transition:
      background-color 180ms ease,
      border-color 180ms ease,
      box-shadow 180ms ease,
      color 180ms ease;
  }

  .map-stage__tab {
    height: 46px;
    color: rgba(199, 245, 255, 0.78);
    font-size: 15px;
  }

  .map-stage__tab:hover,
  .map-stage__tab[aria-selected="true"],
  .map-stage__control-button:hover,
  .map-stage__control-button[aria-pressed="true"],
  .map-stage__view-button:hover {
    color: #ffffff;
    border-color: rgba(136, 243, 255, 0.92);
    background: rgba(0, 101, 153, 0.44);
    box-shadow:
      inset 0 0 22px rgba(48, 216, 255, 0.2),
      0 0 18px rgba(0, 220, 255, 0.24);
  }

  .map-stage__layer-panel,
  .map-stage__view-panel {
    position: absolute;
    z-index: 20;
    display: grid;
    gap: 12px;
    top: 50%;
    transform: translateY(-50%);
  }

  .map-stage__layer-panel {
    left: clamp(24px, 4vw, 76px);
    width: 116px;
  }

  .map-stage__view-panel {
    right: clamp(24px, 4vw, 76px);
    width: 82px;
  }

  .map-stage__control-button {
    display: flex;
    align-items: center;
    justify-content: flex-start;
    gap: 9px;
    height: 46px;
    padding: 0 14px;
    color: rgba(207, 248, 255, 0.72);
    font-size: 14px;
  }

  .map-stage__control-light {
    width: 7px;
    height: 7px;
    flex: 0 0 auto;
    border-radius: 50%;
    background: rgba(126, 219, 255, 0.36);
    box-shadow: 0 0 8px rgba(0, 215, 255, 0.28);
  }

  .map-stage__control-button[aria-pressed="true"] .map-stage__control-light {
    background: #7ff6ff;
    box-shadow: 0 0 12px rgba(127, 246, 255, 0.88);
  }

  .map-stage__view-button {
    height: 46px;
    color: rgba(207, 248, 255, 0.74);
    font-size: 14px;
  }

  @media (max-width: 720px) {
    min-height: 540px;

    .map-stage__title {
      top: 18px;
    }

    .map-stage__title h1 {
      font-size: 24px;
    }

    .map-stage__title p {
      display: none;
    }

    .map-stage__tabs {
      top: 70px;
      grid-template-columns: repeat(3, minmax(74px, 1fr));
      width: calc(100vw - 32px);
      gap: 8px;
    }

    .map-stage__layer-panel {
      top: auto;
      bottom: 20px;
      left: 16px;
      grid-template-columns: repeat(5, minmax(54px, 1fr));
      width: calc(100vw - 32px);
      transform: none;
    }

    .map-stage__view-panel {
      top: 132px;
      right: 16px;
      transform: none;
    }

    .map-stage__control-button {
      justify-content: center;
      height: 44px;
      padding: 0 8px;
      font-size: 12px;
    }

    .map-stage__control-light {
      display: none;
    }
  }
`;
