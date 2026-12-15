package com.kryteria.backend.service;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Locale;

/**
 * Validates uploaded PDF resumes and extracts plain text using Apache PDFBox 3.x.
 */
@Service
public class PdfExtractorService {

    private static final long MAX_FILE_SIZE_BYTES = 5L * 1024 * 1024;
    private static final String PDF_MAGIC_HEADER = "%PDF-";

    public String extractText(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Please upload a non-empty PDF resume file.");
        }

        if (file.getSize() > MAX_FILE_SIZE_BYTES) {
            throw new IllegalArgumentException("Resume file exceeds the 5MB upload limit.");
        }

        String filename = file.getOriginalFilename();
        if (filename == null || !filename.toLowerCase(Locale.ROOT).endsWith(".pdf")) {
            throw new IllegalArgumentException("Invalid file type. Only .pdf resume files are supported.");
        }

        byte[] bytes;
        try {
            bytes = file.getBytes();
        } catch (IOException ex) {
            throw new IllegalArgumentException("Failed to read uploaded PDF file.", ex);
        }

        if (!hasPdfHeader(bytes)) {
            throw new IllegalArgumentException("The uploaded file does not appear to be a valid PDF document.");
        }

        try (PDDocument document = Loader.loadPDF(bytes)) {
            if (document.isEncrypted()) {
                throw new IllegalArgumentException("Encrypted or password-protected PDFs cannot be processed. Please upload an unlocked PDF.");
            }

            PDFTextStripper stripper = new PDFTextStripper();
            stripper.setSortByPosition(true);
            String extracted = stripper.getText(document);

            if (extracted == null || extracted.isBlank()) {
                throw new IllegalArgumentException(
                        "No readable text was found in the PDF. It appears to be empty or an image-only scan; please upload a text-based PDF resume.");
            }

            return extracted.trim();
        } catch (IllegalArgumentException ex) {
            throw ex;
        } catch (IOException ex) {
            throw new IllegalArgumentException("Unable to parse the PDF file. Please verify it is not corrupted.", ex);
        }
    }

    private boolean hasPdfHeader(byte[] bytes) {
        if (bytes.length < PDF_MAGIC_HEADER.length()) {
            return false;
        }
        String header = new String(bytes, 0, PDF_MAGIC_HEADER.length(), StandardCharsets.US_ASCII);
        return PDF_MAGIC_HEADER.equals(header);
    }
}
