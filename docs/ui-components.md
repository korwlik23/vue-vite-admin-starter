# คู่มือเลือกใช้ UI component

ชุดนี้มีครบสำหรับหน้าจอแอดมินทั่วไป **ก่อนสร้างปุ่ม ช่องกรอก กล่อง หรือตารางเอง ให้หาในหน้านี้ก่อน**
ดูของจริงได้ที่หน้า `/ui-components` และดูโค้ดตัวอย่างที่ `src/modules/operations/components/showcase/`

```ts
import { UiButton, UiField, UiInput } from "@/shared/components/ui";
```

## จะทำอะไร ใช้ตัวไหน

### ปุ่มและคำสั่ง

| ต้องการ | ใช้ |
| --- | --- |
| กดแล้วเกิดอะไรขึ้นในหน้านี้ | `UiButton` (หนึ่งหน้ามีปุ่ม `primary` ปุ่มเดียว) |
| ไปหน้าอื่น แต่หน้าตาเป็นปุ่ม | `UiButtonLink` |
| ปุ่มที่มีแต่ไอคอน | `UiIconButton` (ต้องใส่ `label`) |
| ปุ่มรองหลายปุ่มติดกัน | `UiButtonGroup` |
| คำสั่งหลายอย่างซ่อนหลังปุ่มเดียว | `UiMenu` |
| คัดลอกค่า | `UiCopyButton` |
| แถวเครื่องมือเหนือเนื้อหา | `UiToolbar` |

### ช่องกรอก

ใส่ใน `UiField` เสมอ เพื่อให้ได้ป้ายชื่อ คำแนะนำ และข้อความผิดพลาด โดย `id` ของ `UiField` กับช่องกรอกต้องตรงกัน

| ต้องการ | ใช้ |
| --- | --- |
| ข้อความสั้น / ยาว | `UiInput` / `UiTextarea` |
| มีคำนำหน้าหรือต่อท้าย เช่น `https://`, `MB` | `UiInputGroup` ครอบ `UiInput` |
| รหัสผ่าน | `UiPasswordInput` |
| ช่องค้นหา | `UiSearchInput` |
| ตัวเลขที่ต้องแม่น / ค่าคร่าว ๆ | `UiNumberInput` / `UiSlider` |
| รหัส 6 หลัก | `UiPinInput` |
| วันที่ / เวลา / วันที่พร้อมเวลา | `UiDatePicker` / `UiTimeInput` / `UiDateTimePicker` |
| ปฏิทินที่เปิดค้างในหน้า | `UiCalendar` |
| แท็กที่พิมพ์เอง | `UiTagsInput` |
| เลือกไฟล์ / ลากไฟล์มาวาง | `UiFileInput` / `UiDropzone` (เซิร์ฟเวอร์ต้องตรวจไฟล์ซ้ำ) |

### ให้เลือก

| ต้องการ | ใช้ |
| --- | --- |
| **เลือกหนึ่ง ไม่เกินราว 10 ตัวเลือก** | `UiSelect` (ตัวเลือกปกติ ใช้ตัวนี้ก่อน) |
| **เลือกหนึ่งจากรายการยาว ต้องพิมพ์หา** | `UiCombobox` |
| เลือกภาษาของเนื้อหา | `UiLocaleSelect` |
| 2–4 ตัวเลือกสั้น ๆ เห็นพร้อมกัน | `UiSegmented` |
| ตัวเลือกที่ต้องมีคำอธิบาย | `UiRadioCards` |
| ตัวเลือกธรรมดาเรียงกัน | `UiRadio` |
| ติ๊กได้หลายข้อ หรือยอมรับเงื่อนไข | `UiCheckbox` |
| เปิด/ปิดแล้วมีผลทันที | `UiSwitch` |

### กล่องที่ลอยขึ้นมา

| ต้องการ | ใช้ |
| --- | --- |
| ถามก่อนลบหรือทำสิ่งที่ย้อนยาก | `askConfirm()` (ดูตัวอย่างด้านล่าง) |
| กล่องยืนยันที่ต้องค้างไว้ระหว่างทำงาน | `UiConfirmDialog` |
| งานสั้น ๆ เช่น เปลี่ยนชื่อ | `UiDialog` |
| รายละเอียดหรือฟอร์มยาว โดยยังเห็นรายการเดิม | `UiDrawer` |
| แผ่นเลื่อนจากล่างจอบนมือถือ | `UiSheet` |
| ตัวกรองหรือฟอร์มเล็กข้างปุ่ม | `UiPopover` |
| คำใบ้สั้น ๆ ตอนชี้ | `UiTooltip` (มือถือไม่เห็น อย่าใส่ข้อมูลสำคัญ) |
| บอกผลสั้น ๆ ที่มุมจอ | `useToast()` |

`UiConfirmHost` และ `UiToaster` ติดตั้งไว้ใน `App.vue` แล้ว ไม่ต้องวางซ้ำ

### โครงหน้าและการนำทาง

| ต้องการ | ใช้ |
| --- | --- |
| กรอบของทุกหน้า และหัวเรื่อง | `UiPage` และ `UiPageHeader` |
| กล่องเนื้อหา | `UiCard` |
| สลับระหว่างหน้าจอในโมดูลเดียวกัน (เป็นลิงก์) | `UiSubnav` |
| สลับเนื้อหาในหน้าเดียว | `UiTabs` |
| บอกว่าอยู่ตรงไหน | `UiBreadcrumb` |
| แบ่งหน้ารายการ | `UiPagination` |
| งานที่มีลำดับขั้น | `UiStepper` |
| คำถามหรือส่วนที่เปิดดูทีละข้อ | `UiAccordion` |
| เส้นคั่น | `UiDivider` |

### แสดงข้อมูล

| ต้องการ | ใช้ |
| --- | --- |
| ตารางที่เรียงหรือติ๊กแถวได้ | `UiDataTable` คู่กับ `UiSelectionBar` |
| ตารางที่เขียน `<table>` เอง | `UiTableFrame` |
| รายการแบบมือถือ | `UiListGroup` ใส่ `UiListRow` |
| ข้อมูลของรายการเดียว | `UiDescriptionList` |
| ตัวเลขเด่น | `UiStat` |
| เหตุการณ์เรียงตามเวลา | `UiTimeline` |
| สถานะ เช่น เผยแพร่แล้ว | `UiBadge` |
| คำสำคัญหรือตัวกรองที่ใช้อยู่ | `UiTag` |
| รูปหรืออักษรย่อของคน | `UiAvatar` |
| คำสั่งหรือโค้ดให้คัดลอก | `UiCodeBlock` |
| ปุ่มคีย์บอร์ด | `UiKbd` |

### บอกสถานะ

| ต้องการ | ใช้ |
| --- | --- |
| ข้อความสำคัญที่ต้องค้างในหน้า | `UiAlert` |
| ยังไม่มีข้อมูล | `UiEmptyState` |
| กำลังโหลด (รู้รูปร่างเนื้อหา) | `UiSkeleton` |
| ความคืบหน้า | `UiProgress` |

## แบบที่ใช้บ่อย

ช่องกรอกที่ผิด ใส่ `error` ที่ `UiField` และ `invalid` ที่ช่องกรอก:

```vue
<UiField id="seats" :label="t('plan.seats')" :error="errors.seats">
  <UiNumberInput id="seats" v-model="seats" :min="1" :invalid="Boolean(errors.seats)" />
</UiField>
```

ถามก่อนลบ ไม่ต้องวางอะไรใน template:

```ts
import { askConfirm } from "@/shared/composables/useConfirm";

if (!(await askConfirm({
  title: t("page.delete_confirm", { name }),
  description: t("page.delete_confirm_text"), // จะเกิดอะไรขึ้น
  confirmLabel: t("common.actions.delete"), // ชื่อคำสั่ง ไม่ใช่ "ตกลง"
  destructive: true,
}))) return;
```

ในเทสต์ให้ตอบด้วย `answerConfirm(true)` จาก `tests/fixtures/confirm.ts`

## กติกา

- สี เงา และมุมโค้งมาจาก `src/styles/tokens.css` เท่านั้น อยากเปลี่ยนทั้งเว็บให้แก้ที่ไฟล์นี้ไฟล์เดียว
- หน้าในโมดูลห้ามใช้ `<button>`, `<input>`, `<select>`, `<textarea>` ตรง ๆ (มีเทสต์ตรวจ)
- ข้อความทุกคำอยู่ใน `src/locales/{en,th}/` และต้องมีครบทั้งสองภาษา
- ห้ามใช้ `window.confirm` และ `window.alert`
- เพิ่ม component ใหม่ ต้อง export ใน `index.ts`, ใส่ตัวอย่างในหน้า `/ui-components` และเพิ่มชื่อในหน้านี้ (มีเทสต์ตรวจชื่อ)

## ย้ายไปใช้ในโปรเจกต์อื่น

ถ้าเริ่มจาก starter นี้ก็มีครบอยู่แล้ว ถ้าจะย้ายไปโปรเจกต์ Vue 3 อื่น ให้คัดลอก:

1. `src/shared/components/ui/`
2. `src/shared/composables/` เฉพาะ `useToast.ts`, `useConfirm.ts`, `usePageTitle.ts`
3. `src/shared/permissions/` (`UiSubnav` ใช้ซ่อนแท็กที่ไม่มีสิทธิ์)
4. `src/styles/`
5. `src/i18n/` และ `src/locales/{en,th}/ui.json`

แล้วติดตั้ง `reka-ui`, `@lucide/vue`, `@internationalized/date`, `vue-router` และวาง `<UiConfirmHost />` กับ `<UiToaster />` ใน `App.vue`
