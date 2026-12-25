# Portfolio của Nguyen Hung Quang

Nội dung nằm trong `content/`, giao diện nằm trong `src/`. Mỗi lần bạn lưu thay đổi trên GitHub, website tự cập nhật.

| Muốn sửa | Mở file |
| --- | --- |
| Câu mở đầu, kỹ năng, kinh nghiệm, liên hệ | `content/site.json` |
| Sáu con số ở trang chủ | `numbers` trong `content/site.json` |
| Ba nhóm dự án và thứ tự thẻ | `work` trong `content/site.json` |
| Một dự án | `content/projects/<tên>.json` |
| Màu, font, bố cục | `src/style.css` |
| Chuyển động | `src/motion.css` và `src/motion.js` |
| Câu chuyện bằng số liệu ở trang chủ | `story` trong `content/site.json` |
| Biểu đồ đám đông ở trang dự án | `crowd` trong file dự án |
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

**Biểu đồ đám đông:** `total` là tổng số người, `marked` là số người tô hồng, `winner` là `true` nếu muốn làm nổi một người. Chỉ dùng số bạn có nguồn chứng minh.

**Con số lớn trên thẻ:** sửa `figure` và `label` trong file dự án.

**Bài viết chọn lọc:** sửa `articles` trong `content/projects/savills.json`.

**Thêm dự án:** nhân bản một file trong `content/projects/`, đổi `slug`, `order` và nội dung, rồi thêm `slug` đó vào một nhóm trong `work` của `content/site.json`. Dự án chưa có `sections` chỉ hiện thẻ và chưa bấm vào được. Điền `sections` thì trang riêng tự xuất hiện. Hình có sẵn (`art`): `eye`, `search`, `brief`, `pulse`, `travel`, `route`, `ask`, `podium`, `slice`, bỏ trống thì hiện chữ Q. Màu có sẵn: `mai`, `tile`, `thanhlong`, `shutter`, `brick`.

## Đưa lên mạng

Trong Settings, chọn Pages, ở mục Source chọn **GitHub Actions**. Tài khoản GitHub miễn phí cần để repo ở chế độ Public.

## Sửa bằng VS Code

Cần cài một lần: Git, Node.js (bản LTS) và extension **Live Server** trong VS Code.

1. Mở thư mục này trong VS Code, vào Terminal, chạy `npm run watch`. Mỗi lần bạn lưu file, website được dựng lại vào thư mục `dist/`.
2. Bấm chuột phải vào `dist/index.html`, chọn **Open with Live Server** để xem.
3. Xong thì vào Source Control, viết một dòng mô tả, bấm **Commit** rồi **Sync Changes** để đưa lên GitHub.

Đừng sửa trong `dist/`, vì thư mục này bị ghi đè mỗi lần dựng lại.

## Font

Google Sans, tải từ Google Fonts, giấy phép SIL Open Font License 1.1.
