# Portfolio của Nguyen Hung Quang

Nội dung nằm trong `content/`, giao diện nằm trong `src/`. Mỗi lần bạn lưu thay đổi trên GitHub, website tự cập nhật.

| Muốn sửa | Mở file |
| --- | --- |
| Câu mở đầu, kỹ năng, kinh nghiệm, liên hệ | `content/site.json` |
| Một dự án | `content/projects/<tên>.json` |
| Màu, font, bố cục | `src/style.css` |
| Chuyển động | `src/motion.css` và `src/motion.js` |
| Nền chữ Q tương tác | `src/field.js`, chỉnh số ở đầu file |
| Hình minh họa động | `art.mjs` |
| Hình ảnh | `public/img/` |
| CV | `public/docs/` |

## Việc hay làm

**Thêm LinkedIn hoặc CV:** trong `content/site.json`, điền `linkedin`, và điền `cv` là `docs/cv.pdf` sau khi tải CV lên `public/docs/cv.pdf`. Ô nào để trống thì không hiện.

**Thêm hình vào dự án:** tải hình lên `public/img/`, rồi thêm vào `images` của dự án:

```json
"images": [{ "file": "ten-hinh.jpg", "alt": "Mô tả hình", "caption": "Chú thích" }]
```

**Thêm dự án:** nhân bản một file trong `content/projects/`, đổi `slug`, `order` và nội dung. Hình có sẵn (`art`): `eye`, `search`, `brief`, `pulse`, `travel`, bỏ trống thì hiện chữ Q. Màu có sẵn: `mai`, `tile`, `thanhlong`, `shutter`, `brick`.

## Đưa lên mạng

Trong Settings, chọn Pages, ở mục Source chọn **GitHub Actions**. Tài khoản GitHub miễn phí cần để repo ở chế độ Public.

## Xem thử trên máy

Cần Node 18 trở lên. Chạy `node build.mjs` rồi mở `dist/index.html`.

## Font

Google Sans, tải từ Google Fonts, giấy phép SIL Open Font License 1.1.
