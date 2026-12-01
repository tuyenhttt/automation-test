// App DEV giả cho bộ test workflow — chạy ở TIẾN TRÌNH RIÊNG (bộ test dùng spawnSync, chặn event loop của chính nó).
// /login trả HTML có mã hash bundle (phiên bản deploy frontend); /__bump đổi hash; /__mode?m=500 làm /login lỗi.
// In "PORT=<n>" khi sẵn sàng. Chỉ lắng nghe 127.0.0.1.
import http from 'node:http';

const st = { hash: 'aaa111', mode: 'ok' };
const server = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  if (u.pathname === '/__bump') {
    st.hash = `${st.hash}x`;
    res.end('ok');
  } else if (u.pathname === '/__mode') {
    st.mode = u.searchParams.get('m') ?? 'ok';
    res.end('ok');
  } else if (u.pathname === '/login') {
    if (st.mode === '500') {
      res.statusCode = 500;
      res.end('err');
    } else {
      res.setHeader('content-type', 'text/html');
      res.end(`<html><script src="/assets/index-${st.hash}.js"></script></html>`);
    }
  } else if (u.pathname === '/greeting') {
    // Tính năng giả cho kiểm thử đầu-cuối AI agent (agent-e2e.mjs, task WFT-1).
    res.setHeader('content-type', 'text/html; charset=utf-8');
    res.end('<!doctype html><html><head><title>Greeting</title></head><body><h1>Xin chào</h1><button type="button">Lưu</button></body></html>');
  } else {
    res.setHeader('content-type', 'text/html');
    res.end('<html><body>ok</body></html>');
  }
});
server.listen(0, '127.0.0.1', () => console.log(`PORT=${server.address().port}`));
