package com.kryteria.backend.service;

import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;

import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class PdfExtractorServiceTest {

    private final PdfExtractorService pdfExtractorService = new PdfExtractorService();

    @Test
    void extractsTextFromValidPdf() throws Exception {
        byte[] pdfBytes = createPdfWithText("Alex Rivera - Senior Java & React Engineer");
        MockMultipartFile file = new MockMultipartFile(
                "resume",
                "alex_rivera_resume.pdf",
                "application/pdf",
                pdfBytes
        );

        String extracted = pdfExtractorService.extractText(file);
        assertTrue(extracted.contains("Alex Rivera"));
        assertTrue(extracted.contains("Senior Java"));
    }

    @Test
    void rejectsNonPdfFile() {
        MockMultipartFile file = new MockMultipartFile(
                "resume",
                "resume.txt",
                "text/plain",
                "Plain text resume".getBytes(StandardCharsets.UTF_8)
        );

        IllegalArgumentException ex = assertThrows(
                IllegalArgumentException.class,
                () -> pdfExtractorService.extractText(file));
        assertTrue(ex.getMessage().contains(".pdf"));
    }

    @Test
    void rejectsImageOnlyOrBlankPdf() throws Exception {
        byte[] blankPdf = createPdfWithText(null);
        MockMultipartFile file = new MockMultipartFile(
                "resume",
                "blank_scan.pdf",
                "application/pdf",
                blankPdf
        );

        IllegalArgumentException ex = assertThrows(
                IllegalArgumentException.class,
                () -> pdfExtractorService.extractText(file));
        assertTrue(ex.getMessage().contains("No readable text"));
    }

    private byte[] createPdfWithText(String text) throws Exception {
        try (PDDocument doc = new PDDocument();
             ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            PDPage page = new PDPage();
            doc.addPage(page);
            if (text != null) {
                try (PDPageContentStream cs = new PDPageContentStream(doc, page)) {
                    cs.beginText();
                    cs.setFont(new PDType1Font(Standard14Fonts.FontName.HELVETICA), 12);
                    cs.newLineAtOffset(50, 700);
                    cs.showText(text);
                    cs.endText();
                }
            }
            doc.save(out);
            return out.toByteArray();
        }
    }
}
