import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import { appCss } from './lib/render.js';

// 상세페이지 디자인 시스템(폰트 + detail.css)은 전역 <style> 로 한 번만 넣는다.
// 미리보기와 이미지 캡처가 같은 CSS 를 쓰므로 결과가 어긋나지 않는다.
const style = document.createElement('style');
style.setAttribute('data-dps', 'detail');
style.textContent = appCss();
document.head.appendChild(style);

createRoot(document.getElementById('root')).render(<App />);
