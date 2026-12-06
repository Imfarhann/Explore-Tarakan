export type PracticalSection = {
  id: string;
  title: string;
  paragraphs: string[];
  items: string[];
};

export type PracticalInfoContent = {
  intro: string;
  sections: PracticalSection[];
  lodging: {
    title: string;
    description: string;
    empty: string;
  };
};

const id: PracticalInfoContent = {
  intro:
    "[ISI: ringkasan singkat informasi praktis untuk berkunjung ke Tarakan, dengan sumber.]",
  sections: [
    {
      id: "getting-there",
      title: "Cara menuju Tarakan",
      paragraphs: [
        "[ISI: penjelasan umum cara menuju Tarakan, dengan sumber. Jangan cantumkan nama bandara, pelabuhan, maskapai, atau jadwal sebelum diverifikasi.]",
      ],
      items: [
        "[ISI: opsi transportasi masuk pertama, dengan sumber.]",
        "[ISI: opsi transportasi masuk kedua, dengan sumber.]",
        "[ISI: catatan tentang dokumen atau persiapan perjalanan, dengan sumber.]",
      ],
    },
    {
      id: "local-transport",
      title: "Transportasi lokal",
      paragraphs: [
        "[ISI: gambaran umum transportasi lokal di Tarakan, dengan sumber.]",
      ],
      items: [
        "[ISI: moda transportasi lokal pertama beserta catatan tarif bila sudah terverifikasi.]",
        "[ISI: moda transportasi lokal kedua beserta catatan tarif bila sudah terverifikasi.]",
        "[ISI: tips memilih transportasi lokal, dengan sumber.]",
      ],
    },
    {
      id: "contacts",
      title: "Kontak penting",
      paragraphs: [
        "[ISI: daftar kontak darurat dan instansi terkait, dengan sumber. Jangan mengarang nomor telepon.]",
      ],
      items: [
        "[ISI: nama instansi dan nomor kontak, dengan sumber.]",
        "[ISI: nama layanan darurat dan nomor kontak, dengan sumber.]",
        "[ISI: kontak lain yang relevan, dengan sumber.]",
      ],
    },
    {
      id: "tips",
      title: "Tips berkunjung",
      paragraphs: [
        "[ISI: tips umum berkunjung ke Tarakan, dengan sumber.]",
      ],
      items: [
        "[ISI: tips tentang cuaca dan waktu terbaik berkunjung, dengan sumber.]",
        "[ISI: tips tentang pakaian atau perlengkapan, dengan sumber.]",
        "[ISI: tips tentang adat dan etika setempat, dengan sumber.]",
      ],
    },
  ],
  lodging: {
    title: "Penginapan",
    description:
      "[ISI: pengantar singkat daftar penginapan, dengan sumber. Informasi harga dan ketersediaan harus diverifikasi.]",
    empty:
      "[ISI: pesan saat belum ada data penginapan yang diterbitkan.]",
  },
};

const en: PracticalInfoContent = {
  intro:
    "[FILL IN: a short summary of practical information for visiting Tarakan, with sources.]",
  sections: [
    {
      id: "getting-there",
      title: "Getting to Tarakan",
      paragraphs: [
        "[FILL IN: a general explanation of how to get to Tarakan, with sources. Do not include airport names, port names, airlines, or schedules until verified.]",
      ],
      items: [
        "[FILL IN: first entry transport option, with source.]",
        "[FILL IN: second entry transport option, with source.]",
        "[FILL IN: notes on documents or travel preparation, with sources.]",
      ],
    },
    {
      id: "local-transport",
      title: "Local transport",
      paragraphs: [
        "[FILL IN: an overview of local transport in Tarakan, with sources.]",
      ],
      items: [
        "[FILL IN: first local transport mode and fare notes if verified.]",
        "[FILL IN: second local transport mode and fare notes if verified.]",
        "[FILL IN: tips for choosing local transport, with sources.]",
      ],
    },
    {
      id: "contacts",
      title: "Important contacts",
      paragraphs: [
        "[FILL IN: emergency and relevant agency contacts, with sources. Do not invent phone numbers.]",
      ],
      items: [
        "[FILL IN: agency name and contact number, with source.]",
        "[FILL IN: emergency service name and contact number, with source.]",
        "[FILL IN: other relevant contacts, with sources.]",
      ],
    },
    {
      id: "tips",
      title: "Visiting tips",
      paragraphs: [
        "[FILL IN: general tips for visiting Tarakan, with sources.]",
      ],
      items: [
        "[FILL IN: tips on weather and the best time to visit, with sources.]",
        "[FILL IN: tips on clothing or gear, with sources.]",
        "[FILL IN: tips on local customs and etiquette, with sources.]",
      ],
    },
  ],
  lodging: {
    title: "Where to stay",
    description:
      "[FILL IN: a short introduction to the lodging list, with sources. Prices and availability must be verified.]",
    empty:
      "[FILL IN: message shown when no published lodging data is available yet.]",
  },
};

const content: Record<"id" | "en", PracticalInfoContent> = { id, en };

export function getPracticalInfo(locale: string): PracticalInfoContent {
  return locale === "en" ? content.en : content.id;
}
