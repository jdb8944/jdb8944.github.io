// 장비 정보 — Claude가 정리 (2026-10-30). 출처는 각 항목 src. 이미지서클·무게는 판매처/리뷰 기준이 섞여 있어요.
window.GEAR={
 "cameras": [
  {
   "id": "alexa-mini",
   "name": "ARRI ALEXA Mini",
   "short": "알렉사 미니",
   "src": [
    "https://www.arri.com/resource/blob/178064/d84031615b6bf09446aeb7972066b129/alexa-mini-recording-areas-surround-views-and-framelines-sup-4-0-data.pdf",
    "https://www.arri.com/resource/blob/186782/17b5df0a9daa57a1ab753fddae3ace2c/alexa-data-rates-sup-11-and-sup-2-0-data.pdf"
   ],
   "modes": [
    {
     "name": "ARRIRAW 3.4K Open Gate",
     "px": "3424×2202",
     "w": 28.25,
     "h": 18.17,
     "codecs": [
      {
       "name": "ARRIRAW",
       "mbps24": 2214,
       "note": "ARRI SXT 데이터율 표 기준"
      }
     ]
    },
    {
     "name": "ProRes 4K UHD (3.2K 업스케일)",
     "px": "3840×2160",
     "w": 26.4,
     "h": 14.85,
     "codecs": [
      {
       "name": "ProRes 422 HQ",
       "mbps24": 797,
       "note": "ARRI SXT 데이터율 표 기준"
      },
      {
       "name": "ProRes 4444",
       "mbps24": 1195,
       "note": "ARRI SXT 데이터율 표 기준"
      },
      {
       "name": "ProRes 4444 XQ",
       "mbps24": 1791,
       "note": "ARRI SXT 데이터율 표 기준"
      }
     ]
    },
    {
     "name": "ProRes 3.2K",
     "px": "3200×1800",
     "w": 26.4,
     "h": 14.85,
     "codecs": [
      {
       "name": "ProRes 422 HQ",
       "mbps24": 553,
       "note": "ARRI SXT 데이터율 표 기준"
      },
      {
       "name": "ProRes 4444",
       "mbps24": 830,
       "note": "ARRI SXT 데이터율 표 기준"
      },
      {
       "name": "ProRes 4444 XQ",
       "mbps24": 1244,
       "note": "ARRI SXT 데이터율 표 기준"
      }
     ]
    },
    {
     "name": "ARRIRAW 2.8K 16:9",
     "px": "2880×1620",
     "w": 23.76,
     "h": 13.37,
     "codecs": [
      {
       "name": "ARRIRAW",
       "mbps24": 1386,
       "note": "ARRI SXT 데이터율 표 기준"
      }
     ]
    },
    {
     "name": "ProRes HD (2.8K 다운샘플)",
     "px": "1920×1080",
     "w": 23.76,
     "h": 13.37,
     "codecs": [
      {
       "name": "ProRes 422 HQ",
       "mbps24": 198,
       "note": "ARRI SXT 데이터율 표 기준"
      },
      {
       "name": "ProRes 4444",
       "mbps24": 297,
       "note": "ARRI SXT 데이터율 표 기준"
      },
      {
       "name": "ProRes 4444 XQ",
       "mbps24": 446,
       "note": "ARRI SXT 데이터율 표 기준"
      }
     ]
    },
    {
     "name": "ProRes 2K",
     "px": "2048×1152",
     "w": 23.66,
     "h": 13.3,
     "codecs": [
      {
       "name": "ProRes 422 HQ",
       "mbps24": 226,
       "note": "ARRI SXT 데이터율 표 기준"
      },
      {
       "name": "ProRes 4444",
       "mbps24": 340,
       "note": "ARRI SXT 데이터율 표 기준"
      }
     ]
    },
    {
     "name": "4:3 2.8K 아나모픽",
     "px": "2880×2160",
     "w": 23.76,
     "h": 17.82,
     "codecs": [
      {
       "name": "ARRIRAW",
       "mbps24": 1834,
       "note": "ARRI SXT 데이터율 표 기준"
      },
      {
       "name": "ProRes 422 HQ",
       "mbps24": 597,
       "note": "ARRI SXT 데이터율 표 기준"
      },
      {
       "name": "ProRes 4444",
       "mbps24": 896,
       "note": "ARRI SXT 데이터율 표 기준"
      }
     ]
    },
    {
     "name": "S16 HD",
     "px": "1920×1080",
     "w": 13.2,
     "h": 7.43,
     "codecs": [
      {
       "name": "ProRes 422 HQ",
       "mbps24": 198,
       "note": "ARRI SXT 데이터율 표 기준"
      }
     ]
    }
   ],
   "sensor": {
    "w": 28.25,
    "h": 18.17,
    "px": "3424×2202",
    "name": "ARRI ALEV III (S35)",
    "src": "https://www.arri.com/resource/blob/178064/d84031615b6bf09446aeb7972066b129/alexa-mini-recording-areas-surround-views-and-framelines-sup-4-0-data.pdf"
   }
  },
  {
   "id": "s1m2",
   "name": "Panasonic LUMIX S1II",
   "short": "S1M2",
   "src": [
    "https://eww.pavc.panasonic.co.jp/dscoi/DC-S1M2/html/DC-S1M2_DVQP3227_eng/0039.html",
    "https://help.na.panasonic.com/answers/features-and-specifications-lumix-s-series-dc-s1m2esbody/"
   ],
   "modes": [
    {
     "name": "5.8K 17:9",
     "px": "5760×3040",
     "w": 34.37,
     "h": 18.09,
     "codecs": [
      {
       "name": "ProRes 422 HQ",
       "mbps24": 1500
      },
      {
       "name": "ProRes 422",
       "mbps24": 1000
      },
      {
       "name": "ProRes RAW HQ",
       "mbps24": 3400
      },
      {
       "name": "ProRes RAW",
       "mbps24": 2200
      },
      {
       "name": "H.265 10bit",
       "mbps24": 200
      }
     ],
     "note": "센서 크기와 픽셀 수로 계산한 영역"
    },
    {
     "name": "6K 3:2 오픈게이트",
     "px": "5952×3968",
     "w": 35.51,
     "h": 23.61,
     "codecs": [
      {
       "name": "H.265 10bit",
       "mbps24": 200
      }
     ],
     "note": "센서 크기와 픽셀 수로 계산한 영역"
    },
    {
     "name": "4.8K 4:3 아나모픽",
     "px": "4800×3600",
     "w": 28.64,
     "h": 21.42,
     "codecs": [
      {
       "name": "ProRes 422 HQ",
       "mbps24": 1500
      },
      {
       "name": "ProRes 422",
       "mbps24": 1000
      },
      {
       "name": "H.265 10bit",
       "mbps24": 200
      }
     ],
     "note": "센서 크기와 픽셀 수로 계산한 영역"
    },
    {
     "name": "6K 2.4:1",
     "px": "5952×2512",
     "w": 35.51,
     "h": 14.95,
     "codecs": [
      {
       "name": "H.265 10bit",
       "mbps24": 200
      }
     ],
     "note": "센서 크기와 픽셀 수로 계산한 영역"
    },
    {
     "name": "C4K 17:9 (FULL)",
     "px": "4096×2160",
     "w": 35.51,
     "h": 18.73,
     "codecs": [
      {
       "name": "ProRes 422 HQ",
       "mbps24": 778
      },
      {
       "name": "ProRes 422",
       "mbps24": 519
      },
      {
       "name": "H.264 All-I",
       "mbps24": 400
      },
      {
       "name": "H.265 10bit",
       "mbps24": 150
      }
     ],
     "note": "전폭 다운샘플 근사"
    },
    {
     "name": "4K UHD (FULL)",
     "px": "3840×2160",
     "w": 35.51,
     "h": 19.97,
     "codecs": [
      {
       "name": "ProRes 422 HQ",
       "mbps24": 729
      },
      {
       "name": "ProRes 422",
       "mbps24": 486
      },
      {
       "name": "H.264 All-I",
       "mbps24": 400
      },
      {
       "name": "H.265 10bit",
       "mbps24": 150
      }
     ],
     "note": "전폭 다운샘플 근사"
    },
    {
     "name": "C4K 17:9 (Pixel/Pixel)",
     "px": "4096×2160",
     "w": 24.44,
     "h": 12.85,
     "codecs": [
      {
       "name": "ProRes RAW HQ",
       "mbps24": 1700
      },
      {
       "name": "ProRes RAW",
       "mbps24": 1100
      },
      {
       "name": "ProRes 422 HQ",
       "mbps24": 778
      }
     ],
     "note": "센서 크기와 픽셀 수로 계산한 영역"
    },
    {
     "name": "3.3K 4:3 (APS-C)",
     "px": "3328×2496",
     "w": 19.86,
     "h": 14.85,
     "codecs": [
      {
       "name": "ProRes 422 HQ",
       "mbps24": 730
      },
      {
       "name": "ProRes 422",
       "mbps24": 487
      },
      {
       "name": "H.264 All-I",
       "mbps24": 400
      }
     ],
     "note": "센서 크기와 픽셀 수로 계산한 영역"
    }
   ],
   "sensor": {
    "w": 35.8,
    "h": 23.9,
    "px": "6000×4000",
    "name": "풀프레임 24MP",
    "src": "https://apotelyt.com/camera-specs/panasonic-s1-ii-sensor-size"
   }
  },
  {
   "id": "fx3",
   "name": "Sony FX3",
   "short": "FX3",
   "src": [
    "https://www.sony-asia.com/electronics/interchangeable-lens-cameras/ilme-fx3a/specifications",
    "https://helpguide.sony.net/ilc/2510/v1/en/contents/0404M_angle_of_view.html"
   ],
   "modes": [
    {
     "name": "4K UHD 풀프레임",
     "px": "3840×2160",
     "w": 35.6,
     "h": 20.03,
     "codecs": [
      {
       "name": "XAVC S-I 4:2:2 10bit",
       "mbps24": 240,
       "note": "29.97p 300 · 59.94p 600Mbps"
      },
      {
       "name": "XAVC HS 4:2:2 10bit",
       "mbps24": 100
      },
      {
       "name": "XAVC S 4:2:2 10bit",
       "mbps24": 100
      }
     ]
    },
    {
     "name": "4K 100/120p (약 1.1배 크롭)",
     "px": "3840×2160",
     "w": 32.36,
     "h": 18.21,
     "codecs": [
      {
       "name": "XAVC HS/S 4:2:2 10bit",
       "mbps24": null,
       "note": "120p 280Mbps"
      }
     ],
     "note": "크롭 배율 1.1은 리뷰 수치"
    },
    {
     "name": "S35 HD (1.5배)",
     "px": "1920×1080",
     "w": 23.73,
     "h": 13.35,
     "codecs": [
      {
       "name": "XAVC S-I HD",
       "mbps24": 89
      }
     ],
     "note": "S35에서는 4K 녹화 불가"
    }
   ],
   "sensor": {
    "w": 35.6,
    "h": 23.8,
    "px": "4240×2832",
    "name": "풀프레임 12MP",
    "src": "https://en.wikipedia.org/wiki/Sony_FX3"
   }
  },
  {
   "id": "fx2",
   "name": "Sony FX2",
   "short": "FX2",
   "src": [
    "https://www.sony-asia.com/electronics/interchangeable-lens-cameras/ilme-fx2/specifications",
    "https://helpguide.sony.net/ilc/2530/v1/en/contents/0404M_angle_of_view.html"
   ],
   "modes": [
    {
     "name": "4K 풀프레임 (7K 오버샘플)",
     "px": "3840×2160",
     "w": 35.9,
     "h": 20.2,
     "codecs": [
      {
       "name": "XAVC S-I 4:2:2 10bit",
       "mbps24": 240,
       "note": "29.97p 300Mbps"
      },
      {
       "name": "XAVC HS 4:2:2 10bit",
       "mbps24": 100
      },
      {
       "name": "XAVC S 4:2:2 10bit",
       "mbps24": 100
      }
     ],
     "note": "29.97p까지"
    },
    {
     "name": "4K S35 (1.5배, 50/60p)",
     "px": "3840×2160",
     "w": 23.93,
     "h": 13.46,
     "codecs": [
      {
       "name": "XAVC S-I 4:2:2 10bit",
       "mbps24": 240,
       "note": "59.94p 600Mbps"
      }
     ],
     "note": "50/60p는 자동으로 S35"
    },
    {
     "name": "HD (최대 120p)",
     "px": "1920×1080",
     "w": 35.9,
     "h": 20.2,
     "codecs": [
      {
       "name": "XAVC S-I HD",
       "mbps24": 89
      },
      {
       "name": "XAVC S HD",
       "mbps24": 50
      }
     ],
     "note": "화각은 풀프레임 근사"
    }
   ],
   "sensor": {
    "w": 35.9,
    "h": 23.9,
    "px": "7008×4672",
    "name": "풀프레임 33MP",
    "src": "https://www.cliftoncameras.co.uk/uploads/specifications/Sony%20FX2%20Specification.pdf"
   }
  },
  {
   "id": "fx5",
   "name": "Sony FX5",
   "short": "FX5",
   "src": [
    "https://www.sony.co.uk/electronics/interchangeable-lens-cameras/ilme-fx5",
    "https://www.newsshooter.com/2026/07/22/sony-fx5-5k60-open-gate-32-5k120-169-x-ocn-internal-raw-recording/",
    "https://www.dpreview.com/reviews/avant-garde-cinema-sony-fx5-is-a-dramatic-departure/"
   ],
   "sensor": {
    "w": 35.9,
    "h": 24.0,
    "px": "4992×3328",
    "name": "풀프레임 적층 16.6MP",
    "src": "https://www.sony.co.uk/electronics/interchangeable-lens-cameras/ilme-fx5"
   },
   "modes": [
    {
     "name": "5K 3:2 오픈게이트",
     "px": "4992×3328",
     "w": 35.9,
     "h": 23.93,
     "codecs": [
      {
       "name": "X-OCN LT",
       "mbps24": 712,
       "note": "공식 712Mbps"
      },
      {
       "name": "X-OCN C1",
       "mbps24": 536,
       "note": "공식 536Mbps"
      },
      {
       "name": "X-OCN C2",
       "mbps24": 429,
       "note": "공식 429Mbps"
      }
     ],
     "note": "X-OCN 전용 · 최대 60p"
    },
    {
     "name": "5K 17:9",
     "px": "4992×2632",
     "w": 35.9,
     "h": 18.93,
     "codecs": [
      {
       "name": "X-OCN LT",
       "mbps24": 563,
       "note": "면적 비례 추정 (5K 3:2 공식 수치 기준)"
      },
      {
       "name": "X-OCN C1",
       "mbps24": 424,
       "note": "면적 비례 추정 (5K 3:2 공식 수치 기준)"
      },
      {
       "name": "X-OCN C2",
       "mbps24": 339,
       "note": "면적 비례 추정 (5K 3:2 공식 수치 기준)"
      },
      {
       "name": "XAVC S-I 4:2:2 10bit",
       "mbps24": 240,
       "note": "DCI 4K로 기록 · FX3 같은 규격 기준 추정"
      }
     ],
     "note": "XAVC는 4K로 다운샘플"
    },
    {
     "name": "5K 16:9",
     "px": "4992×2808",
     "w": 35.9,
     "h": 20.19,
     "codecs": [
      {
       "name": "X-OCN LT",
       "mbps24": 601,
       "note": "면적 비례 추정 (5K 3:2 공식 수치 기준)"
      },
      {
       "name": "X-OCN C1",
       "mbps24": 452,
       "note": "면적 비례 추정 (5K 3:2 공식 수치 기준)"
      },
      {
       "name": "X-OCN C2",
       "mbps24": 362,
       "note": "면적 비례 추정 (5K 3:2 공식 수치 기준)"
      },
      {
       "name": "XAVC S-I 4:2:2 10bit",
       "mbps24": 240,
       "note": "UHD로 기록 · FX3 같은 규격 기준 추정"
      },
      {
       "name": "XAVC HS-L 4:2:2 10bit",
       "mbps24": 100,
       "note": "FX3 같은 규격 기준 추정"
      },
      {
       "name": "XAVC S-L 4:2:2 10bit",
       "mbps24": 100,
       "note": "FX3 같은 규격 기준 추정"
      }
     ],
     "note": "XAVC는 UHD로 다운샘플 · 최대 120p"
    },
    {
     "name": "3.8K 16:9 (풀프레임 크롭)",
     "px": "3840×2160",
     "w": 27.62,
     "h": 15.53,
     "codecs": [
      {
       "name": "X-OCN LT",
       "mbps24": 355,
       "note": "면적 비례 추정 (5K 3:2 공식 수치 기준)"
      },
      {
       "name": "X-OCN C1",
       "mbps24": 268,
       "note": "면적 비례 추정 (5K 3:2 공식 수치 기준)"
      },
      {
       "name": "X-OCN C2",
       "mbps24": 214,
       "note": "면적 비례 추정 (5K 3:2 공식 수치 기준)"
      }
     ],
     "note": "X-OCN"
    },
    {
     "name": "S35 3.2K 16:9",
     "px": "3264×1836",
     "w": 23.47,
     "h": 13.2,
     "codecs": [
      {
       "name": "XAVC S-I 4:2:2 10bit",
       "mbps24": 240,
       "note": "UHD로 기록 · FX3 같은 규격 기준 추정"
      },
      {
       "name": "XAVC S-L 4:2:2 10bit",
       "mbps24": 100,
       "note": "FX3 같은 규격 기준 추정"
      }
     ],
     "note": "XAVC 전용"
    }
   ]
  },
  {
   "id": "osmo4p",
   "name": "DJI Osmo Pocket 4P",
   "short": "오즈모 포켓 4P",
   "src": [
    "https://store.dji.com/mt/product/osmo-pocket-4p",
    "https://drdrone.ca/pages/dji-osmo-pocket-4p-technical-specifications"
   ],
   "modes": [
    {
     "name": "4K 16:9 (35mm 환산)",
     "px": "3840×2160",
     "w": 36,
     "h": 20.25,
     "codecs": [
      {
       "name": "HEVC",
       "mbps24": null,
       "note": "최대 180Mbps만 공개"
      }
     ],
     "note": "센서 mm가 공개되지 않아 35mm 환산 화각으로 계산 · 렌즈는 \"오즈모 고정 렌즈\" 사용"
    }
   ],
   "sensor": {
    "w": 36,
    "h": 24,
    "px": null,
    "name": "1인치 센서 (화각은 35mm 환산으로 표기)",
    "eq": true,
    "src": "https://www.fonearena.com/blog/?p=485084"
   }
  },
  {
   "id": "leica-r4s",
   "name": "Leica R4s (35mm 필름)",
   "short": "R4s",
   "src": [
    "https://en.wikipedia.org/wiki/Leica_R4%E2%80%93R7"
   ],
   "modes": [
    {
     "name": "135 필름 풀프레임",
     "px": null,
     "w": 36,
     "h": 24,
     "codecs": []
    }
   ],
   "sensor": {
    "w": 36,
    "h": 24,
    "px": null,
    "name": "135 필름 프레임"
   }
  }
 ],
 "lenses": [
  {
   "id": "nisi-18",
   "set": "NiSi Aureus",
   "name": "NiSi Aureus 18mm",
   "short": "Aureus 18mm",
   "f": 18,
   "t": "T1.4",
   "ic": 46,
   "cf": 0.25,
   "front": 90,
   "w": 1300,
   "mount": "PL",
   "src": "https://www.newsshooter.com/2025/04/05/nisi-aureus-prime-t1-4-cinema-lens-series/"
  },
  {
   "id": "nisi-24",
   "set": "NiSi Aureus",
   "name": "NiSi Aureus 24mm",
   "short": "Aureus 24mm",
   "f": 24,
   "t": "T1.4",
   "ic": 46,
   "cf": 0.33,
   "front": 90,
   "w": 1300,
   "mount": "PL",
   "src": "https://www.newsshooter.com/2025/04/05/nisi-aureus-prime-t1-4-cinema-lens-series/"
  },
  {
   "id": "nisi-35",
   "set": "NiSi Aureus",
   "name": "NiSi Aureus 35mm",
   "short": "Aureus 35mm",
   "f": 35,
   "t": "T1.4",
   "ic": 46,
   "cf": 0.35,
   "front": 90,
   "w": 1300,
   "mount": "PL",
   "src": "https://www.newsshooter.com/2025/04/05/nisi-aureus-prime-t1-4-cinema-lens-series/"
  },
  {
   "id": "nisi-50",
   "set": "NiSi Aureus",
   "name": "NiSi Aureus 50mm",
   "short": "Aureus 50mm",
   "f": 50,
   "t": "T1.4",
   "ic": 46,
   "cf": 0.55,
   "front": 90,
   "w": 1300,
   "mount": "PL",
   "src": "https://www.newsshooter.com/2025/04/05/nisi-aureus-prime-t1-4-cinema-lens-series/"
  },
  {
   "id": "nisi-85",
   "set": "NiSi Aureus",
   "name": "NiSi Aureus 85mm",
   "short": "Aureus 85mm",
   "f": 85,
   "t": "T1.4",
   "ic": 46,
   "cf": 0.9,
   "front": 90,
   "w": 1300,
   "mount": "PL",
   "src": "https://www.cinelenswiki.com/lens:nisiaureus85mmt1.4"
  },
  {
   "id": "nisi-135",
   "set": "NiSi Athena",
   "name": "NiSi Athena 135mm",
   "short": "Athena 135mm",
   "f": 135,
   "t": "T2.2",
   "ic": 46,
   "cf": 1.0,
   "front": 80,
   "w": 980,
   "mount": "PL/E/RF/L",
   "src": "https://proav.co.uk/nisi-135mm-athena-prime-full-frame-cinema-lens-t2-2"
  },
  {
   "id": "dul-21",
   "set": "DULENS APO Mini",
   "name": "DULENS APO Mini 21mm",
   "short": "APO Mini 21mm",
   "f": 21,
   "t": "T2.6",
   "ic": 46,
   "cf": 0.3,
   "front": 80,
   "w": 549,
   "mount": "PL/EF",
   "src": "https://ducloslenses.com/products/apo-mini-prime-21mm-t2-6"
  },
  {
   "id": "dul-31",
   "set": "DULENS APO Mini",
   "name": "DULENS APO Mini 31mm",
   "short": "APO Mini 31mm",
   "f": 31,
   "t": "T2.4",
   "ic": 46,
   "cf": 0.38,
   "front": 80,
   "w": 544,
   "mount": "PL/EF",
   "src": "https://ducloslenses.com/products/apo-mini-prime-31mm-t2-4"
  },
  {
   "id": "dul-43",
   "set": "DULENS APO Mini",
   "name": "DULENS APO Mini 43mm",
   "short": "APO Mini 43mm",
   "f": 43,
   "t": "T2.4",
   "ic": 46,
   "cf": 0.6,
   "front": 80,
   "w": 500,
   "mount": "PL/EF",
   "src": "https://rule.com/product/dulens-apo-mini-primes"
  },
  {
   "id": "dul-58",
   "set": "DULENS APO Mini",
   "name": "DULENS APO Mini 58mm",
   "short": "APO Mini 58mm",
   "f": 58,
   "t": "T2.4",
   "ic": 46,
   "cf": 0.69,
   "front": 80,
   "w": 499,
   "mount": "PL/EF",
   "src": "https://cinelenswiki.com/lens:dulensapo_mini_prime-58mmt2.4"
  },
  {
   "id": "dul-85",
   "set": "DULENS APO Mini",
   "name": "DULENS APO Mini 85mm",
   "short": "APO Mini 85mm",
   "f": 85,
   "t": "T2.4",
   "ic": 46,
   "cf": 0.84,
   "front": 80,
   "w": 531,
   "mount": "PL/EF",
   "src": "https://ducloslenses.com/products/apo-mini-prime-85mm-t2-4"
  },
  {
   "id": "dul-110",
   "set": "DULENS APO Mini",
   "name": "DULENS APO Mini 110mm",
   "short": "APO Mini 110mm",
   "f": 110,
   "t": "T2.4",
   "ic": 46,
   "cf": 1.17,
   "front": 80,
   "w": null,
   "mount": "PL/EF",
   "src": "https://rule.com/product/dulens-apo-mini-primes"
  },
  {
   "id": "dzo-12",
   "set": "DZOFilm Vespid",
   "name": "DZOFilm Vespid 12mm",
   "short": "Vespid 12mm",
   "f": 12,
   "t": "T2.8",
   "ic": 46.5,
   "cf": 0.2,
   "front": 80,
   "w": 725,
   "mount": "PL/EF",
   "src": "https://www.trm.fr/en/camera-optics/dzofilm-vespid-12mm-t2-8-pl-ef-lens/"
  },
  {
   "id": "dzo-90m",
   "set": "DZOFilm Vespid",
   "name": "DZOFilm Vespid 90mm Macro",
   "short": "Vespid 90mm Macro",
   "f": 90,
   "t": "T2.8",
   "ic": 46.5,
   "cf": 0.258,
   "front": 80,
   "w": 800,
   "mount": "PL/EF",
   "src": "https://cinegearpro.co.uk/products/dzofilm-90mm-t2-8-macro-vespid-prime-full-frame-cinema-lens-ef-pl-mount"
  },
  {
   "id": "mir-37",
   "set": "빈티지 M42",
   "name": "MIR-1V 37mm",
   "short": "37mm",
   "f": 37,
   "t": "f/2.8",
   "ic": 43.3,
   "cf": 0.7,
   "front": null,
   "w": 200,
   "mount": "M42",
   "src": "https://lens-db.com/mir-1v-37mm-f28-1984"
  },
  {
   "id": "helios-58",
   "set": "빈티지 M42",
   "name": "Helios 44-2 58mm",
   "short": "44-2 58mm",
   "f": 58,
   "t": "f/2",
   "ic": 43.3,
   "cf": 0.5,
   "front": null,
   "w": 230,
   "mount": "M42",
   "src": "https://kamerastore.com/products/helios-58mm-f2-helios-44-2-m42-101"
  },
  {
   "id": "jup-85",
   "set": "빈티지 M42",
   "name": "Jupiter-9 85mm",
   "short": "85mm",
   "f": 85,
   "t": "f/2",
   "ic": 43.3,
   "cf": 0.8,
   "front": null,
   "w": 360,
   "mount": "M42",
   "src": "https://lens-db.com/jupiter-9-85mm-f2-mc"
  },
  {
   "id": "osmo-20",
   "set": "오즈모 고정 렌즈",
   "name": "Osmo Pocket 4P 광각 (20mm 환산)",
   "short": "Pocket 4P 광각 (20mm 환산)",
   "f": 20,
   "t": "f/2.0",
   "ic": null,
   "cf": 0.09,
   "front": null,
   "w": null,
   "mount": "고정",
   "src": "https://drdrone.ca/pages/dji-osmo-pocket-4p-technical-specifications"
  },
  {
   "id": "osmo-60",
   "set": "오즈모 고정 렌즈",
   "name": "Osmo Pocket 4P 망원 (60mm 환산)",
   "short": "Pocket 4P 망원 (60mm 환산)",
   "f": 60,
   "t": "f/1.8",
   "ic": null,
   "cf": 0.2,
   "front": null,
   "w": null,
   "mount": "고정",
   "src": "https://drdrone.ca/pages/dji-osmo-pocket-4p-technical-specifications"
  }
 ]
};
