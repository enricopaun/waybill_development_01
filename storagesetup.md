# Configurare Supabase Storage pentru Documente

## Problema
Aplicația necesită un storage bucket pentru încărcarea și vizualizarea documentelor. Această configurare trebuie făcută manual în Supabase Dashboard.

## Pași de Configurare

### 1. Creează Storage Bucket

1. Accesează **Supabase Dashboard** → **Storage**
2. Click pe **"New bucket"**
3. Completează:
   - **Name**: `application-documents`
   - **Public bucket**: ❌ **Dezactivat** (Keep private)
   - **File size limit**: `10485760` (10MB)
   - **Allowed MIME types**: 
     ```
     application/pdf
     image/jpeg
     image/jpg
     image/png
     ```
4. Click **"Create bucket"**

### 2. Configurează RLS Policies (IMPORTANT!)

După ce ai rulat migrările din `supabase/migrations/`, verifică că următoarele policies există în **Storage** → **Policies** → **storage.objects**:

#### Policy 1: Upload pentru utilizatori
- **Name**: `Users can upload documents to own folder`
- **Command**: `INSERT`
- **Target roles**: `authenticated`
- **WITH CHECK**:
  ```sql
  bucket_id = 'application-documents' 
  AND (storage.foldername(name))[1] = auth.uid()::text
  ```

#### Policy 2: Vizualizare proprii documente
- **Name**: `Users can view own documents`
- **Command**: `SELECT`
- **Target roles**: `authenticated`
- **USING**:
  ```sql
  bucket_id = 'application-documents' 
  AND (storage.foldername(name))[1] = auth.uid()::text
  ```

#### Policy 3: Update pentru utilizatori
- **Name**: `Users can update own documents`
- **Command**: `UPDATE`
- **Target roles**: `authenticated`
- **USING** și **WITH CHECK**:
  ```sql
  bucket_id = 'application-documents' 
  AND (storage.foldername(name))[1] = auth.uid()::text
  ```

#### Policy 4: Ștergere pentru utilizatori
- **Name**: `Users can delete own documents`
- **Command**: `DELETE`
- **Target roles**: `authenticated`
- **USING**:
  ```sql
  bucket_id = 'application-documents' 
  AND (storage.foldername(name))[1] = auth.uid()::text
  ```

#### Policy 5: Staff poate vedea toate documentele
- **Name**: `Staff can view all documents`
- **Command**: `SELECT`
- **Target roles**: `authenticated`
- **USING**:
  ```sql
  bucket_id = 'application-documents'
  AND EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role IN ('admin', 'staff')
  )
  ```

#### Policy 6: Admin poate gestiona toate documentele
- **Name**: `Admin can manage all documents`
- **Command**: `ALL`
- **Target roles**: `authenticated`
- **USING** și **WITH CHECK**:
  ```sql
  bucket_id = 'application-documents'
  AND EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'
  )
  ```

### 3. Verificare

După configurare, testează:

1. **Upload document** - merge la `/infiinteaza` și încearcă să încarci un document
2. **Vizualizare document** - mergi la `/documente` și verifică că poți vedea documentele
3. **Preview document** - click pe un document pentru previzualizare
4. **Download document** - descarcă un document
5. **Ștergere document** - șterge un document

### 4. Troubleshooting

#### Eroare: "new row violates row-level security policy"
- Verifică că policies sunt create corect în Storage
- Asigură-te că utilizatorul este autentificat (`auth.uid()` returnează valoare)

#### Eroare: "Failed to upload file"
- Verifică că bucket-ul `application-documents` există
- Verifică că MIME types sunt configurate corect
- Verifică că file size limit este setat la 10MB

#### Eroare: "Nu s-a putut încărca previzualizarea"
- Verifică că policy `SELECT` este configurată
- Verifică că `getDocumentUrl` folosește `createSignedUrl` corect
- Verifică în browser console pentru detalii despre eroare

#### Documentele nu apar în listă
- Verifică că tabelul `application_documents` are RLS policies corecte
- Verifică în Supabase Dashboard → Database → application_documents
- Rulează query manual pentru a vedea dacă documentele există:
  ```sql
  SELECT * FROM application_documents 
  WHERE application_id IN (
    SELECT id FROM business_applications WHERE user_id = auth.uid()
  );
  ```

### 5. Structura Path-urilor în Storage

Documentele sunt organizate astfel:
```
application-documents/
  {user_id}/
    {application_id}/
      {document_type}/
        {timestamp}-{filename}
```

Exemplu:
```
application-documents/
  550e8400-e29b-41d4-a716-446655440000/
    123e4567-e89b-12d3-a456-426614174000/
      ci_asociat/
        1729436800000-carte_identitate.pdf
      statut/
        1729436900000-statut_srl.pdf
```

## Migrări Importante

Asigură-te că ai rulat următoarele migrări în ordine:

1. ✅ `20251017175104_create_waybill_schema.sql` - Schema de bază
2. ✅ `20251018134954_create_storage_bucket_for_documents.sql` - Creează bucket
3. ✅ `20251018140442_create_storage_policies_for_documents.sql` - Policies de bază
4. ✅ `20251018141117_create_document_sharing_system.sql` - Sharing system
5. ✅ `20251020160000_fix_storage_policies.sql` - **NOU** - Fix pentru policies

## Note Importante

- **Bucket-ul TREBUIE să fie PRIVAT** (public = false)
- **Fișierele sunt accesate prin Signed URLs** (expiră după 1 oră)
- **RLS Policies protejează datele** - utilizatorii văd doar propriile documente
- **Staff/Admin au acces la toate documentele** pentru suport

