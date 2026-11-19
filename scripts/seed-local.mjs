#!/usr/bin/env node
/**
 * Idempotently seeds local Docker Supabase with realistic mock Stories (Published + Drafts),
 * Tags, Storytellers, and Channels without touching existing real Stories.
 *
 * Always talks to local Supabase (`supabase status -o json`), never Cloud Supabase.
 */
import { execSync } from "node:child_process";
import { createClient } from "@supabase/supabase-js";

function readLocalSupabaseStatus() {
  const raw = execSync("pnpm --silent supabase status -o json", { encoding: "utf8" });
  const parsed = JSON.parse(raw);
  if (!parsed.API_URL || !parsed.SERVICE_ROLE_KEY) {
    throw new Error("Local Supabase is not running. Start it first with `pnpm supabase start`.");
  }
  return { apiUrl: parsed.API_URL, serviceRoleKey: parsed.SERVICE_ROLE_KEY };
}

/** @type {Array<{ youtube_id: string; youtube_title: string; display_title: string; synopsis: string; scare_level: number | null; broadcast_date: string | null; added_at: string; province: string | null; place: string | null; channel: string | null; status: "published" | "draft"; tags: string[]; storytellers: string[]; }>} */
const MOCK_STORIES = [
  {
    youtube_id: "mock0000001",
    youtube_title: "เวรดึกตึกเก่า - น้องมิว | Mock Story",
    display_title: "เวรดึกตึกเก่า",
    synopsis:
      "พยาบาลจบใหม่ได้รับมอบหมายให้ขึ้นเวรดึกที่ตึกผู้ป่วยหลังเก่าซึ่งใกล้จะปิดปรับปรุง คืนแรกทุกอย่างดูเงียบสงบกว่าปกติ จนกระทั่งกริ่งเรียกพยาบาลจากห้องท้ายสุดที่ไม่มีผู้ป่วยดังขึ้นตอนตีสาม และเมื่อเธอเดินไปเปิดประตูกลับพบว่าเตียงยังอุ่นอยู่",
    scare_level: 5,
    broadcast_date: "2026-09-18",
    added_at: "2026-11-04T14:00:00Z",
    province: "เชียงใหม่",
    place: "โรงพยาบาลประจำอำเภอ",
    channel: "The Ghost Radio",
    status: "published",
    tags: ["โรงพยาบาล", "บ้านร้าง"],
    storytellers: ["น้องมิว"],
  },
  {
    youtube_id: "mock0000002",
    youtube_title: "บ้านเช่าราคาถูก - พี่นัท | Mock Story",
    display_title: "บ้านเช่าราคาถูก",
    synopsis:
      "ครอบครัวเล็ก ๆ ย้ายเข้าบ้านเช่าสองชั้นที่ราคาถูกผิดปกติ เจ้าของบ้านขอไว้เพียงข้อเดียวว่าห้ามเปิดห้องเก็บของชั้นบน ไม่กี่คืนต่อมาลูกสาวคนเล็กเริ่มพูดคุยกับใครบางคนหน้าประตูห้องนั้นทุกคืนหลังเที่ยงคืน",
    scare_level: 4,
    broadcast_date: "2026-08-22",
    added_at: "2026-11-02T12:30:00Z",
    province: "นนทบุรี",
    place: "หมู่บ้านเก่าแถวบางใหญ่",
    channel: "The Ghost Radio",
    status: "published",
    tags: ["ผีบ้าน", "บ้านร้าง"],
    storytellers: ["พี่นัท"],
  },
  {
    youtube_id: "mock0000003",
    youtube_title: "ยามชายแดน - ลุงชาญ | Mock Story",
    display_title: "ยามชายแดน",
    synopsis:
      "ทหารเกณฑ์สองนายได้รับคำสั่งให้เฝ้าป้อมยามริมชายแดนในคืนฝนตกหนัก วิทยุสื่อสารกับฐานขาดหายไปดื้อ ๆ ก่อนจะมีเสียงเรียกชื่อพวกเขาดังออกมาจากแนวป่า ด้วยน้ำเสียงที่เหมือนหัวหน้าหมู่ที่ควรจะนอนอยู่ที่ฐานทุกประการ",
    scare_level: 4,
    broadcast_date: "2026-07-11",
    added_at: "2026-10-30T15:00:00Z",
    province: "กาญจนบุรี",
    place: "ป้อมยามริมชายแดน",
    channel: "The Ghost Radio",
    status: "published",
    tags: ["ทหาร", "ทางเปลี่ยว"],
    storytellers: ["ลุงชาญ"],
  },
  {
    youtube_id: "mock0000004",
    youtube_title: "โบกรถกลางทางโค้ง - ป้าแดง | Mock Story",
    display_title: "โบกรถกลางทางโค้ง",
    synopsis:
      "คนขับรถบรรทุกเห็นหญิงสาวใส่ชุดสีอ่อนยืนโบกรถอยู่ตรงทางโค้งขึ้นเขาตอนเที่ยงคืน ด้วยความสงสารเขาจึงจอดรับ เธอบอกจุดหมายเป็นชื่อหมู่บ้านที่เขาไม่เคยได้ยินมาก่อน และตลอดทางกระจกมองหลังกลับว่างเปล่า",
    scare_level: 2,
    broadcast_date: "2026-06-05",
    added_at: "2026-10-27T11:00:00Z",
    province: "เพชรบูรณ์",
    place: "โค้งขึ้นเขาค้อ",
    channel: "หลอนไดอารี่",
    status: "published",
    tags: ["ถนน", "ทางเปลี่ยว"],
    storytellers: ["ป้าแดง", "พี่นัท"],
  },
  {
    youtube_id: "mock0000005",
    youtube_title: "ศาลาท้ายวัด - ลุงชาญ | Mock Story",
    display_title: "ศาลาท้ายวัด",
    synopsis:
      "เด็กวัดได้รับหน้าที่เดินปิดไฟศาลาท้ายวัดทุกค่ำ วันหนึ่งเขาสังเกตเห็นคนมานั่งพนมมือหันหน้าเข้าหาพระประธานอยู่ในศาลา ทั้งที่ประตูวัดปิดลงกลอนไปตั้งแต่หัวค่ำแล้ว",
    scare_level: 3,
    broadcast_date: "2026-05-19",
    added_at: "2026-10-24T10:00:00Z",
    province: "พระนครศรีอยุธยา",
    place: "วัดเก่าริมแม่น้ำ",
    channel: "The Ghost Radio",
    status: "published",
    tags: ["วัด"],
    storytellers: ["ลุงชาญ"],
  },
  {
    youtube_id: "mock0000006",
    youtube_title: "ห้องเรียนชั้นสาม - น้องมิว | Mock Story",
    display_title: "ห้องเรียนชั้นสาม",
    synopsis:
      "นักเรียนมัธยมกลุ่มหนึ่งแอบอยู่ทำโครงงานจนค่ำในอาคารไม้เก่า จู่ ๆ ไฟห้องเรียนชั้นสามก็เปิดสว่างขึ้นเองทั้งที่ชั้นนั้นปิดใช้งานมาหลายปี เพื่อนคนหนึ่งที่ยืนอยู่ลานด้านล่างยืนยันว่าเห็นเงาครูเดินผ่านหน้าต่างไปทีละบาน",
    scare_level: 1,
    broadcast_date: "2026-04-03",
    added_at: "2026-10-21T09:00:00Z",
    province: null,
    place: "โรงเรียนมัธยมเก่า",
    channel: "The Ghost Radio",
    status: "published",
    tags: ["โรงเรียน"],
    storytellers: ["น้องมิว"],
  },
  {
    youtube_id: "mock0000007",
    youtube_title: "ลิฟต์ชั้นใต้ดิน - พี่เอ | Mock Story",
    display_title: "ลิฟต์ชั้นใต้ดิน",
    synopsis:
      "พนักงานรักษาความปลอดภัยกะดึกของโรงพยาบาลเอกชนสังเกตว่าลิฟต์ตัวริมสุดจะเลื่อนลงไปจอดชั้นใต้ดินเองทุกคืนเวลาตีสอง ทั้งที่ชั้นนั้นมีเพียงห้องเก็บเอกสารเก่าและต้องใช้คีย์การ์ดของหัวหน้าเวรเท่านั้น",
    scare_level: 4,
    broadcast_date: "2026-03-14",
    added_at: "2026-10-18T16:20:00Z",
    province: "กรุงเทพมหานคร",
    place: "โรงพยาบาลย่านฝั่งธน",
    channel: "The Ghost Radio",
    status: "published",
    tags: ["โรงพยาบาล"],
    storytellers: ["พี่เอ"],
  },
  {
    youtube_id: "mock0000008",
    youtube_title: "เปลเข็นตอนตีสอง - น้องบีม | Mock Story",
    display_title: "เปลเข็นตอนตีสอง",
    synopsis:
      "บุรุษพยาบาลฝึกงานได้ยินเสียงล้อเปลเข็นดังเอี๊ยดอ๊าดวิ่งผ่านหน้าห้องพักเวรทุกคืนในเวลาเดิม พอคืนที่สามเขารวบรวมความกล้าแง้มประตูออกไปดู กลับเห็นเพียงรอยน้ำเปียกเป็นทางยาวมุ่งตรงไปยังห้องผ่าตัดเก่า",
    scare_level: 5,
    broadcast_date: "2026-02-28",
    added_at: "2026-10-15T13:00:00Z",
    province: "ขอนแก่น",
    place: "ตึกศัลยกรรมเก่า",
    channel: "The Ghost Radio",
    status: "published",
    tags: ["โรงพยาบาล"],
    storytellers: ["น้องบีม"],
  },
  {
    youtube_id: "mock0000009",
    youtube_title: "ห้องเก็บศพเก่า - ลุงชาญ | Mock Story",
    display_title: "ห้องเก็บศพเก่า",
    synopsis:
      "นักศึกษาแพทย์ฝึกงานถูกรุ่นพี่ไหว้วานให้ลงไปหยิบแฟ้มในห้องเก็บเอกสารที่ติดกับห้องเก็บศพเดิม ขณะกำลังค้นแฟ้ม ประตูเหล็กหนักด้านหลังก็ปิดล็อกเองพร้อมเสียงเคาะเบา ๆ จากด้านในตู้เย็นเก่า",
    scare_level: 5,
    broadcast_date: "2026-01-25",
    added_at: "2026-10-12T18:00:00Z",
    province: "นครราชสีมา",
    place: null,
    channel: "เดอะช็อก",
    status: "published",
    tags: ["โรงพยาบาล"],
    storytellers: ["ลุงชาญ"],
  },
  {
    youtube_id: "mock0000010",
    youtube_title: "วอร์ดเด็กชั้นสี่ - ป้าแดง | Mock Story",
    display_title: "วอร์ดเด็กชั้นสี่",
    synopsis:
      "คุณแม่ที่มานอนเฝ้าลูกป่วยในวอร์ดเด็กเห็นเด็กชายตัวเล็กยืนมองอยู่ที่ปลายเตียงข้าง ๆ ทุกคืน เธอคิดว่าเป็นลูกของคนไข้เตียงถัดไป จนกระทั่งเช้าวันหนึ่งพยาบาลบอกว่าเตียงนั้นปิดซ่อมและว่างมาหลายเดือนแล้ว",
    scare_level: 3,
    broadcast_date: "2025-12-19",
    added_at: "2026-10-09T14:30:00Z",
    province: "สงขลา",
    place: "โรงพยาบาลในตัวเมืองหาดใหญ่",
    channel: "The Ghost Radio",
    status: "published",
    tags: ["โรงพยาบาล"],
    storytellers: ["ป้าแดง"],
  },
  {
    youtube_id: "mock0000011",
    youtube_title: "เสียงเรียกจากบ่อน้ำ - พี่นัท | Mock Story",
    display_title: "เสียงเรียกจากบ่อน้ำ",
    synopsis:
      "หญิงสาวกลับไปเยี่ยมบ้านยายที่ต่างจังหวัดช่วงวันหยุดยาว เธอเริ่มได้ยินเสียงกระซิบเรียกชื่อเล่นตัวเองดังมาจากบ่อน้ำร้างหลังบ้านทุกเย็นหลังพระอาทิตย์ตก ยายสั่งห้ามเด็ดขาดไม่ให้ขานรับไม่ว่าจะได้ยินเสียงเหมือนใครก็ตาม",
    scare_level: 3,
    broadcast_date: "2025-11-21",
    added_at: "2026-10-06T11:15:00Z",
    province: "อุดรธานี",
    place: "บ้านยายริมทุ่ง",
    channel: "หลอนไดอารี่",
    status: "published",
    tags: ["ผีบ้าน", "บ้านร้าง"],
    storytellers: ["พี่นัท"],
  },
  {
    youtube_id: "mock0000012",
    youtube_title: "รถเมล์เที่ยวสุดท้าย - น้องมิว | Mock Story",
    display_title: "รถเมล์เที่ยวสุดท้าย",
    synopsis:
      "หนุ่มออฟฟิศทำโอทีจนดึกแล้วขึ้นรถเมล์เที่ยวสุดท้ายกลับหอพัก ผู้โดยสารทุกคนบนรถนั่งนิ่งหันหน้าตรงไม่พูดไม่จา และไม่ว่าเขาจะกดกริ่งกี่ครั้ง รถก็ไม่ยอมจอดที่ป้ายหน้าซอยบ้านของเขา",
    scare_level: 2,
    broadcast_date: "2025-10-09",
    added_at: "2026-10-03T19:00:00Z",
    province: "ชลบุรี",
    place: "ถนนสุขุมวิทช่วงบางแสน",
    channel: "The Ghost Radio",
    status: "published",
    tags: ["ถนน"],
    storytellers: ["น้องมิว"],
  },
  {
    youtube_id: "mock0000013",
    youtube_title: "ตุ๊กตาในห้องเก็บของ - พี่เอ | Mock Story",
    display_title: "ตุ๊กตาในห้องเก็บของ",
    synopsis:
      "คู่รักที่เพิ่งซื้อทาวน์เฮาส์มือสองเจอตุ๊กตาเด็กผู้หญิงสภาพเก่าซุกอยู่ในห้องเก็บของใต้บันได พวกเขานำไปทิ้งถังขยะหน้าหมู่บ้านถึงสองครั้ง แต่ทุกเช้าวันถัดมามันก็กลับมานั่งหันหน้าเข้าห้องรับแขกอยู่ที่เดิม",
    scare_level: 4,
    broadcast_date: "2025-09-30",
    added_at: "2026-09-30T10:00:00Z",
    province: "นนทบุรี",
    place: null,
    channel: "The Ghost Radio",
    status: "published",
    tags: ["ผีบ้าน"],
    storytellers: ["พี่เอ"],
  },
  {
    youtube_id: "mock0000014",
    youtube_title: "ศาลเจ้าริมคลอง - ลุงชาญ | Mock Story",
    display_title: "ศาลเจ้าริมคลอง",
    synopsis:
      "ครอบครัวริมคลองสังเกตว่าศาลเจ้าไม้เก่าหน้าท่าน้ำมีธูปดอกใหม่ถูกจุดทิ้งไว้ทุกเช้า ทั้งที่ทุกคนในบ้านไม่เคยตื่นก่อนหกโมง และคืนหนึ่งลูกชายก็เห็นเรือพายลำเล็กมาจอดเทียบท่าน้ำทั้งที่ไม่มีคนพาย",
    scare_level: 2,
    broadcast_date: "2025-08-14",
    added_at: "2026-09-27T08:45:00Z",
    province: "พระนครศรีอยุธยา",
    place: "คลองสายเก่า",
    channel: "เดอะช็อก",
    status: "published",
    tags: ["วัด", "เรือนไทย"],
    storytellers: ["ลุงชาญ"],
  },
  {
    youtube_id: "mock0000015",
    youtube_title: "ค่ายลูกเสือบนดอย - น้องบีม | Mock Story",
    display_title: "ค่ายลูกเสือบนดอย",
    synopsis:
      "นักเรียนชั้น ม.ต้น เดินทางไปเข้าค่ายลูกเสือบนดอยสามวันสองคืน คืนที่สองระหว่างรอบกองไฟดับลง ครูเวรเดินเช็กชื่อตามเต็นท์แล้วพบว่าเต็นท์ท้ายสุดมีคนนอนเกินจำนวนนักเรียนมาหนึ่งคน",
    scare_level: 4,
    broadcast_date: "2025-07-11",
    added_at: "2026-09-24T17:00:00Z",
    province: "เชียงราย",
    place: "ค่ายลูกเสือบนดอย",
    channel: "The Ghost Radio",
    status: "published",
    tags: ["โรงเรียน"],
    storytellers: ["น้องบีม"],
  },
  {
    youtube_id: "mock0000016",
    youtube_title: "กุฏิร้างหลังเขา - พี่นัท | Mock Story",
    display_title: "กุฏิร้างหลังเขา",
    synopsis:
      "พระบวชใหม่ได้รับมอบหมายให้ไปช่วยปัดกวาดกุฏิไม้ร้างท้ายวัดก่อนพลบค่ำ แต่พอเดินกลับออกมากลับรู้สึกว่าทางดินลูกรังยาวกว่าขามาหลายเท่า และเสียงกลองเพลที่ควรจะเงียบไปแล้วกลับดังก้องมาจากด้านหลัง",
    scare_level: 3,
    broadcast_date: "2025-06-02",
    added_at: "2026-09-21T15:30:00Z",
    province: "เชียงใหม่",
    place: "วัดป่าบนดอย",
    channel: "The Ghost Radio",
    status: "published",
    tags: ["วัด", "ทางเปลี่ยว"],
    storytellers: ["พี่นัท"],
  },
  {
    youtube_id: "mock0000017",
    youtube_title: "หอพักนักศึกษาชั้นห้า - น้องบีม | Mock Story",
    display_title: "หอพักนักศึกษาชั้นห้า",
    synopsis:
      "นักศึกษาปีหนึ่งย้ายเข้าหอพักใกล้มหาวิทยาลัยซึ่งเหลือห้องว่างเพียงห้องเดียวบนชั้นห้า รุ่นพี่หลายคนเตือนสั้น ๆ ว่าอย่าเปิดประตูถ้ามีคนมาเคาะหลังสี่ทุ่ม แต่คืนแรกก็มีเสียงคนเดินลากรองเท้าแตะมาหยุดอยู่หน้าห้องของเขาพอดี",
    scare_level: 4,
    broadcast_date: "2025-05-14",
    added_at: "2026-09-18T12:00:00Z",
    province: "เชียงใหม่",
    place: "หอพักย่านหลังมอ",
    channel: "หลอนไดอารี่",
    status: "published",
    tags: ["หอพัก", "โรงเรียน"],
    storytellers: ["น้องบีม"],
  },
  {
    youtube_id: "mock0000018",
    youtube_title: "ด่านตรวจกลางป่า - พี่เอ | Mock Story",
    display_title: "ด่านตรวจกลางป่า",
    synopsis:
      "เจ้าหน้าที่สองนายประจำด่านตรวจบนถนนสายเปลี่ยวตัดผ่านป่า ทุกคืนราวตีหนึ่งจะมีรถกระบะสีเข้มคันเดิมขับผ่านด่านไปอย่างช้า ๆ แต่เมื่อวิทยุเช็กกับด่านถัดไปซึ่งห่างออกไปเพียงสิบกิโลเมตร กลับไม่เคยมีรถคันนั้นขับผ่านไปถึงเลยสักครั้ง",
    scare_level: 4,
    broadcast_date: "2025-04-24",
    added_at: "2026-09-15T09:30:00Z",
    province: "อุบลราชธานี",
    place: "ทางหลวงสายตัดป่า",
    channel: "The Ghost Radio",
    status: "published",
    tags: ["ถนน", "ทหาร", "ทางเปลี่ยว"],
    storytellers: ["พี่เอ"],
  },
  {
    youtube_id: "mock0000019",
    youtube_title: "ห้องพักหมายเลข 404 - คุณต้น | Mock Story",
    display_title: "ห้องพักหมายเลข 404",
    synopsis:
      "เซลส์ขายของเดินทางไปต่างจังหวัดและเข้าพักโรงแรมเก่าใจกลางเมืองในคืนฝนตก ทีวีในห้องเปิดขึ้นเองกลางดึกพร้อมเสียงน้ำไหลในห้องน้ำ ทั้งที่ก๊อกน้ำถูกปิดสนิทและพื้นห้องน้ำแห้งผาก",
    scare_level: 5,
    broadcast_date: "2025-03-10",
    added_at: "2026-09-12T20:00:00Z",
    province: "กรุงเทพมหานคร",
    place: "โรงแรมเก่าย่านลาดพร้าว",
    channel: "The Ghost Radio",
    status: "published",
    tags: ["โรงแรม"],
    storytellers: ["คุณต้น"],
  },
  {
    youtube_id: "mock0000020",
    youtube_title: "บังกะโลท้ายหาด - คุณฝ้าย | Mock Story",
    display_title: "บังกะโลท้ายหาด",
    synopsis:
      "กลุ่มเพื่อนสี่คนจองบังกะโลหลังในสุดริมทะเลเพราะเงียบสงบและราคาดี คืนแรกหลังกลับจากกินข้าว พวกเขาเห็นรอยเท้าเปียกทรายเดินจากระเบียงเข้ามาหยุดอยู่หน้าห้องนอน ทั้งที่ประตูหน้าต่างล็อกกลอนจากด้านในทั้งหมด",
    scare_level: 4,
    broadcast_date: "2025-02-18",
    added_at: "2026-09-09T16:00:00Z",
    province: "ภูเก็ต",
    place: "บังกะโลหาดทางใต้",
    channel: "The Ghost Radio",
    status: "published",
    tags: ["โรงแรม"],
    storytellers: ["คุณฝ้าย"],
  },
  {
    youtube_id: "mock0000021",
    youtube_title: "เรือนไม้ริมสวนยาง - คุณชา | Mock Story",
    display_title: "เรือนไม้ริมสวนยาง",
    synopsis:
      "ชายหนุ่มกลับไปเฝ้าสวนยางแทนญาติที่ต่างจังหวัดและต้องค้างคืนในเรือนไม้ยกสูงกลางสวน กลางดึกได้ยินเสียงคนกรีดยางดังก้องอยู่รอบบ้าน ทั้งที่คืนนั้นฝนตกหนักจนไม่มีชาวบ้านคนไหนออกมากรีดยางได้",
    scare_level: 4,
    broadcast_date: "2025-01-08",
    added_at: "2026-09-06T13:45:00Z",
    province: "นครศรีธรรมราช",
    place: "สวนยางเชิงเขา",
    channel: "The Ghost Radio",
    status: "published",
    tags: ["ผีบ้าน", "ทางเปลี่ยว"],
    storytellers: ["คุณชา"],
  },
  {
    youtube_id: "mock0000022",
    youtube_title: "คืนหลงทางที่ปาย - คุณต้น | Mock Story",
    display_title: "คืนหลงทางที่ปาย",
    synopsis:
      "นักท่องเที่ยวสองคนขับรถออกจากตัวอำเภอตอนพลบค่ำเพื่อกลับที่พักตามแผนที่นำทาง แต่ถนนลาดยางกลับค่อย ๆ กลายเป็นทางดินแคบและพาพวกเขาวนกลับมาหน้าบ้านไม้หลังเดิมที่มีแสงตะเกียงสว่างอยู่ถึงสามรอบ",
    scare_level: 5,
    broadcast_date: "2024-11-29",
    added_at: "2026-09-03T10:15:00Z",
    province: "แม่ฮ่องสอน",
    place: "เส้นทางขึ้นเขาไปปาย",
    channel: "เดอะช็อก",
    status: "published",
    tags: ["ถนน", "ทางเปลี่ยว"],
    storytellers: ["คุณต้น"],
  },
  {
    youtube_id: "mock0000023",
    youtube_title: "ห้องเช่าชั้นลอย - คุณฝ้าย | Mock Story",
    display_title: "ห้องเช่าชั้นลอย",
    synopsis:
      "พนักงานร้านอาหารเช่าห้องชั้นลอยใกล้ที่ทำงานเพราะเดินไปได้สะดวก ทุกคืนตอนใกล้สางเธอจะได้ยินเสียงเก้าอี้ไม้ถูกลากไปมาจากห้องด้านบน ทั้งที่เจ้าของตึกยืนยันว่าดาดฟ้าด้านบนไม่มีห้องพักและล็อกกุญแจไว้ตลอด",
    scare_level: 3,
    broadcast_date: "2024-10-15",
    added_at: "2026-08-30T11:00:00Z",
    province: "กรุงเทพมหานคร",
    place: "ตึกแถวย่านอนุสาวรีย์",
    channel: "หลอนไดอารี่",
    status: "published",
    tags: ["หอพัก", "ผีบ้าน"],
    storytellers: ["คุณฝ้าย"],
  },
  {
    youtube_id: "mock0000024",
    youtube_title: "เสียงกลองสะบัดชัยกลางดึก - พี่นัท | Mock Story",
    display_title: "เสียงกลองสะบัดชัยกลางดึก",
    synopsis:
      "ช่างภาพสารคดีไปค้างคืนที่บ้านพักใกล้โบราณสถานเพื่อรอถ่ายภาพหมอกตอนเช้า ราวตีสองเขาได้ยินเสียงกลองและขบวนคนเดินผ่านหน้าต่าง แต่เมื่อเปิดม่านออกไปดูกลับมีเพียงหมอกขาวทึบและถนนที่ว่างเปล่า",
    scare_level: 4,
    broadcast_date: "2024-09-05",
    added_at: "2026-08-26T09:00:00Z",
    province: "ลำปาง",
    place: "ชุมชนเก่าใกล้วัด",
    channel: "The Ghost Radio",
    status: "published",
    tags: ["วัด", "ผีบ้าน"],
    storytellers: ["พี่นัท"],
  },
  {
    youtube_id: "mock0000025",
    youtube_title: "บ้านพักครูท้ายโรงเรียน - น้องบีม | Mock Story",
    display_title: "บ้านพักครูท้ายโรงเรียน",
    synopsis:
      "ครูบรรจุใหม่ย้ายเข้าบ้านพักครูหลังเก่าที่อยู่ติดกับแปลงเกษตรท้ายโรงเรียน คืนแรกเธอก็ได้ยินเสียงชอล์กเขียนกระดานดังมาจากห้องเก็บของข้างบ้าน ทั้งที่คืนนั้นเป็นวันเสาร์และทั้งโรงเรียนไม่มีใครอยู่เลย",
    scare_level: 4,
    broadcast_date: "2024-07-19",
    added_at: "2026-08-22T14:00:00Z",
    province: "ขอนแก่น",
    place: "โรงเรียนประถมชนบท",
    channel: "The Ghost Radio",
    status: "published",
    tags: ["โรงเรียน", "ผีบ้าน"],
    storytellers: ["น้องบีม"],
  },
  {
    youtube_id: "mock0000026",
    youtube_title: "สะพานข้ามคลองเก่า - คุณฝ้าย | Mock Story",
    display_title: "สะพานข้ามคลองเก่า",
    synopsis:
      "นักศึกษาขี่มอเตอร์ไซค์กลับหอผ่านสะพานไม้เก่าหลังเลิกงานพิเศษ เครื่องยนต์ดับลงกลางสะพานพอดีพร้อมกลิ่นดอกไม้เย็น ๆ ลอยมาตามลม ก่อนจะมีเงาคนยืนเกาะราวสะพานหันมามองอยู่ไม่ไกล",
    scare_level: 4,
    broadcast_date: "2024-06-11",
    added_at: "2026-08-18T18:30:00Z",
    province: "สงขลา",
    place: "สะพานเก่าใกล้มหาวิทยาลัย",
    channel: "The Ghost Radio",
    status: "published",
    tags: ["ถนน", "ทางเปลี่ยว"],
    storytellers: ["คุณฝ้าย"],
  },
  {
    youtube_id: "mockdraft01",
    youtube_title: "คืนเฝ้าไข้ห้องพิเศษ - คุณต้น | Mock Draft",
    display_title: "คืนเฝ้าไข้ห้องพิเศษ",
    synopsis:
      "ฉบับร่างที่กรอกข้อมูลครบแล้ว พร้อมทดสอบกดเผยแพร่ในหน้าจัดการของผู้คัดสรร ชายหนุ่มไปเฝ้าญาติที่ห้องพิเศษชั้นแปดและเห็นเงาคนเดินผ่านม่านกั้นเตียงกลางดึก",
    scare_level: 4,
    broadcast_date: "2026-10-01",
    added_at: "2026-11-05T08:00:00Z",
    province: "เชียงใหม่",
    place: "ห้องพิเศษชั้นแปด",
    channel: "The Ghost Radio",
    status: "draft",
    tags: ["โรงพยาบาล"],
    storytellers: ["คุณต้น"],
  },
  {
    youtube_id: "mockdraft02",
    youtube_title: "บ้านพักตากอากาศเขาใหญ่ | Mock Draft",
    display_title: "บ้านพักตากอากาศเขาใหญ่",
    synopsis: "",
    scare_level: null,
    broadcast_date: null,
    added_at: "2026-11-05T07:30:00Z",
    province: "นครราชสีมา",
    place: "รีสอร์ตเก่าแถวเขาใหญ่",
    channel: null,
    status: "draft",
    tags: ["โรงแรม"],
    storytellers: [],
  },
];

async function ensureVocabulary(db, table, names) {
  const { data: existing, error } = await db.from(table).select("id, name");
  if (error) throw error;
  const byKey = new Map(existing.map((row) => [row.name.trim().toLowerCase(), row.id]));
  const missing = [...new Set(names.map((n) => n.trim()).filter(Boolean))].filter((n) => !byKey.has(n.toLowerCase()));
  if (missing.length > 0) {
    const { data: inserted, error: insertError } = await db
      .from(table)
      .insert(missing.map((name) => ({ name })))
      .select("id, name");
    if (insertError) throw insertError;
    for (const row of inserted) byKey.set(row.name.trim().toLowerCase(), row.id);
  }
  return byKey;
}

async function main() {
  const { apiUrl, serviceRoleKey } = readLocalSupabaseStatus();
  const db = createClient(apiUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const tagMap = await ensureVocabulary(
    db,
    "tags",
    MOCK_STORIES.flatMap((s) => s.tags),
  );
  const tellerMap = await ensureVocabulary(
    db,
    "storytellers",
    MOCK_STORIES.flatMap((s) => s.storytellers),
  );

  // Insert new mock stories without overwriting existing rows; backfill missing channel on existing mock rows.
  const rows = MOCK_STORIES.map((s) => ({
    youtube_id: s.youtube_id,
    youtube_title: s.youtube_title,
    display_title: s.display_title,
    synopsis: s.synopsis,
    scare_level: s.scare_level,
    broadcast_date: s.broadcast_date,
    added_at: s.added_at,
    province: s.province,
    place: s.place,
    channel: s.channel,
    status: s.status,
  }));
  const { error: upsertError } = await db
    .from("stories")
    .upsert(rows, { onConflict: "youtube_id", ignoreDuplicates: true });
  if (upsertError) throw upsertError;

  const mockIds = MOCK_STORIES.map((s) => s.youtube_id);
  const { data: dbStories, error: fetchError } = await db
    .from("stories")
    .select("id, youtube_id, channel")
    .in("youtube_id", mockIds);
  if (fetchError) throw fetchError;
  const storyIdByYt = new Map(dbStories.map((s) => [s.youtube_id, s]));

  // Fill channel on existing mock rows that were seeded before the channel column existed.
  for (const mock of MOCK_STORIES) {
    const existing = storyIdByYt.get(mock.youtube_id);
    if (existing && existing.channel === null && mock.channel !== null) {
      const { error } = await db.from("stories").update({ channel: mock.channel }).eq("id", existing.id);
      if (error) throw error;
    }
  }

  const tagLinks = [];
  const tellerLinks = [];
  for (const mock of MOCK_STORIES) {
    const existing = storyIdByYt.get(mock.youtube_id);
    if (!existing) continue;
    for (const t of mock.tags) {
      const tagId = tagMap.get(t.trim().toLowerCase());
      if (tagId) tagLinks.push({ story_id: existing.id, tag_id: tagId });
    }
    for (const s of mock.storytellers) {
      const tellerId = tellerMap.get(s.trim().toLowerCase());
      if (tellerId) tellerLinks.push({ story_id: existing.id, storyteller_id: tellerId });
    }
  }

  if (tagLinks.length > 0) {
    const { error } = await db.from("story_tags").upsert(tagLinks, { onConflict: "story_id,tag_id", ignoreDuplicates: true });
    if (error) throw error;
  }
  if (tellerLinks.length > 0) {
    const { error } = await db
      .from("story_storytellers")
      .upsert(tellerLinks, { onConflict: "story_id,storyteller_id", ignoreDuplicates: true });
    if (error) throw error;
  }

  const [{ count: published }, { count: draft }] = await Promise.all([
    db.from("stories").select("*", { count: "exact", head: true }).eq("status", "published"),
    db.from("stories").select("*", { count: "exact", head: true }).eq("status", "draft"),
  ]);
  console.log(`Seeded local Supabase (${apiUrl}): ${published} published, ${draft} draft stories.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
