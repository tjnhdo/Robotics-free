import './globals.css'; import type {ReactNode} from 'react'; export const metadata = {
  title: 'Robot Của Bé - Học Robotics Miễn Phí Cho Bé 8 Tuổi',
  description: 'Web học robotics miễn phí cho bé: lắp ráp, nối dây, viết lệnh, chạy thử. 8 đồ chơi: xe tránh vật cản, nhà tự động, quạt tự động, thùng rác tự mở, xe dò đường, tưới cây, đèn giao thông, cửa tự động. Không cần mua bộ kit.',
  keywords: ['robot của bé', 'học robotics miễn phí', 'robot cho bé 8 tuổi', 'xe tránh vật cản', 'lập trình cho bé', 'stem cho bé'],
  openGraph: {
    title: 'Robot Của Bé - Học Robotics Miễn Phí',
    description: 'Lắp ráp, nối dây, viết lệnh, chạy thử. 8 đồ chơi robotics miễn phí cho bé, không cần mua kit.',
    url: 'https://robotics-free-122u.vercel.app',
    siteName: 'Robot Của Bé',
    locale: 'vi_VN',
    type: 'website',
  },
};; export default function Root({children}:{children:ReactNode}){return <html lang='vi'><head><link href='https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;600&display=swap' rel='stylesheet'/></head><body>{children}</body></html>}
