# deploy/infra-stack — ติดตั้งหลังบ้านนี้ด้วย InfraStack

```bash
infra new shop cms-go      # ทั้งชุด: shop-api + shop-admin (ตัวนี้) + shop-site
infra deploy shop
```

หรือเฉพาะหลังบ้าน: `infra new shop-admin cms-admin` แล้ว `infra env shop-admin` ตั้ง
`APP_DOMAIN` และ `PUBLIC_API_BASE_URL` เอง · คู่มือเต็ม: InfraStack `docs/32-starters.md`

| | |
|---|---|
| **URL ของ API** | `PUBLIC_API_BASE_URL` ส่งตอน container เริ่ม → `/config.js` — เปลี่ยนแล้วแค่ `infra restart` ไม่ต้อง build ใหม่ · ต้องเป็น `https://` (ตรวจใน `docker/19-validate-runtime-config.sh`) |
| **CORS** | API ต้องมี origin ของหลังบ้านใน `CORS_ALLOWED_ORIGINS` — suite ตั้งให้แล้ว |
| **rolling deploy** | healthcheck `wget /healthz` + `/tmp/drain` (nginx alpine มี busybox `wget`) |
| **read-only rootfs** | เขียนได้เฉพาะ `/tmp` และ `/var/cache/nginx` (tmpfs) |
