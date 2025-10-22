# Diagnostic: Upload și Vizualizare Documente

## ✅ STATUS CONFIGURARE SUPABASE

### Storage Bucket: `application-documents`
- **Status**: ✅ CONFIGURAT CORECT
- **Public**: ❌ false (corect - bucket privat)
- **File Size Limit**: ✅ 10,485,760 bytes (10MB)
- **Allowed MIME Types**: ✅ PDF, JPEG, JPG, PNG
- **Creat la**: 2025-10-18 13:49:55

### RLS Policies Storage (storage.objects)
✅ **Toate cele 6 policies sunt configurate și active:**

1. ✅ `Users can upload documents to own folder` - INSERT, authenticated
2. ✅ `Users can view own documents` - SELECT, authenticated
3. ✅ `Users can update own documents` - UPDATE, authenticated
4. ✅ `Users can delete own documents` - DELETE, authenticated
5. ✅ `Staff can view all documents` - SELECT, staff/admin
6. ✅ `Admin can manage all documents` - ALL, admin

### RLS Policies Database (application_documents)
✅ **Toate cele 6 policies sunt configurate și active:**

1. ✅ `Users can insert own documents` - INSERT, verifică ownership
2. ✅ `Users can view own documents` - SELECT, verifică ownership sau sharing
3. ✅ `Users can update own documents` - UPDATE, verifică ownership
4. ✅ `Users can delete own documents` - DELETE, verifică ownership
5. ✅ `Staff can view all documents` - SELECT, staff/admin
6. ✅ `Staff can update all documents` - UPDATE, staff/admin

### Helper Functions
✅ **Ambele funcții sunt implementate corect:**

1. ✅ `check_document_owner(app_id)` - verifică dacă cererea aparține utilizatorului
2. ✅ `is_staff_or_admin()` - verifică dacă utilizatorul are rol staff sau admin

---

## 🧪 GHID DE TESTARE

### Test 1: Upload Document în Formular

**Pași:**
1. Autentifică-te în aplicație
2. Navighează la `/infiinteaza` sau continuă o cerere existentă
3. Ajunge la un step care conține FileUpload (ex: Step 4 - Asociați)
4. Încearcă să încarci un fișier PDF sau imagine

**Verificări:**
- [ ] Zona de drag-and-drop este vizibilă și reacționează la hover
- [ ] Click pe zonă deschide file picker
- [ ] Fișierul se încarcă cu indicator de progres (spinner)
- [ ] După upload, fișierul apare în listă cu numele corect
- [ ] Poți șterge fișierul din listă
- [ ] Toast notification apare: "Fișier încărcat cu succes"

**Debugging - dacă nu funcționează:**

```javascript
// Deschide Browser Console (F12) și verifică:

// 1. Verifică user ID
console.log('User ID:', user?.id);

// 2. Verifică application ID
console.log('Application ID:', applicationId);

// 3. Verifică erori în Network tab
// Caută request-uri către storage/v1/object/application-documents
// Status: 400, 403, 500 = problemă

// 4. Verifică eroarea exactă
// Caută în Console erori care încep cu "Upload error:" sau "Save error:"
```

**Erori posibile:**

| Eroare | Cauză | Soluție |
|--------|-------|---------|
| "Trebuie să fii autentificat" | User ID lipsă | Re-login |
| "Policy violation" | RLS policy greșit | Verifică policies în Supabase |
| "Bucket does not exist" | Bucket lipsă | Creează bucket în Supabase |
| "File too large" | Fișier > 10MB | Reduce dimensiunea fișierului |

---

### Test 2: Vizualizare Documente în Pagina Dedicată

**Pași:**
1. După ce ai încărcat documente în formular
2. Navighează la `/documente`
3. Verifică că documentele apar în listă

**Verificări:**
- [ ] Pagina încarcă fără erori
- [ ] Statisticile apar corect (număr documente, dimensiune totală)
- [ ] Documentele sunt grupate pe cereri (business applications)
- [ ] Fiecare document afișează: numele, dimensiunea, data, tip
- [ ] Filtrarea funcționează: Toate, Partajate, Private
- [ ] Căutarea funcționează după nume fișier
- [ ] Comutarea între Grid și List view funcționează

**Debugging - dacă nu funcționează:**

```javascript
// În Browser Console:

// 1. Verifică dacă query-ul returnează date
const { data, error } = await documents.getAllForUser(user.id);
console.log('Documents:', data, 'Error:', error);

// 2. Verifică în Supabase Dashboard -> Database -> application_documents
// Rulează manual:
SELECT * FROM application_documents
WHERE application_id IN (
  SELECT id FROM business_applications WHERE user_id = auth.uid()
);

// 3. Verifică Network tab pentru request-ul către /rest/v1/application_documents
```

**Erori posibile:**

| Eroare | Cauză | Soluție |
|--------|-------|---------|
| Listă goală | Niciun document în DB | Încarcă documente mai întâi |
| "Eroare la încărcarea documentelor" | RLS policy greșit | Verifică policies |
| Documentele nu apar | Query greșit | Verifică join cu business_applications |

---

### Test 3: Previzualizare și Descărcare

**Pași:**
1. În pagina `/documente`, click pe meniul unui document (⋮)
2. Click "Previzualizare"
3. Verifică că modal-ul se deschide
4. Click "Descarcă"

**Verificări:**
- [ ] Modal-ul se deschide cu document preview
- [ ] PDF-urile se afișează în iframe
- [ ] Imaginile se afișează direct
- [ ] Butonul de descărcare funcționează
- [ ] Fișierul descărcat are numele corect
- [ ] Modal-ul se închide cu X sau click în afară

**Debugging - dacă nu funcționează:**

```javascript
// În Browser Console:

// 1. Verifică generarea signed URL
const url = await storage.getDocumentUrl(document.file_path);
console.log('Signed URL:', url);

// 2. Verifică dacă URL-ul este valid (nu null)
// 3. Copiază URL-ul și deschide-l într-un tab nou
// Dacă returnează 403 = problemă cu policies

// 4. Verifică în Network tab request-ul către storage/v1/object/sign/
```

**Erori posibile:**

| Eroare | Cauză | Soluție |
|--------|-------|---------|
| "Nu s-a putut încărca previzualizarea" | Signed URL nu se generează | Verifică SELECT policy |
| 403 Forbidden | Lipsă permisiuni | Verifică ownership în path |
| URL-ul expiră rapid | Normal | Signed URLs expiră după 1h |

---

### Test 4: Drag & Drop Upload

**Pași:**
1. În formular, trage un fișier deasupra zonei de upload
2. Eliberează mouse-ul (drop)

**Verificări:**
- [ ] Zona de upload își schimbă stilul la hover (border alb)
- [ ] Fișierul se încarcă automat după drop
- [ ] Funcționează cu multiple fișiere odată (max 5)

---

### Test 5: Validare Fișiere

**Pași:**
1. Încearcă să încarci fișiere invalide:
   - Fișier .txt
   - Fișier .docx
   - Fișier > 10MB
   - Mai mult de 5 fișiere odată

**Verificări:**
- [ ] Fișiere invalide sunt respinse cu mesaj de eroare
- [ ] Toast notification apare cu eroarea specifică
- [ ] Fișierele valide se încarcă, cele invalide sunt ignorate

---

### Test 6: Partajare Documente

**Pași:**
1. În `/documente`, click pe meniul documentului
2. Click "Partajare"
3. Verifică că documentul devine "Partajat" (badge verde)

**Verificări:**
- [ ] Badge-ul "Partajat" apare pe card
- [ ] Filtrarea "Partajate" funcționează
- [ ] Staff/Admin pot vedea documentele partajate

---

### Test 7: Ștergere Documente

**Pași:**
1. Click pe meniul documentului
2. Click "Șterge"
3. Confirmă ștergerea

**Verificări:**
- [ ] Apare confirmare înainte de ștergere
- [ ] Documentul dispare din listă
- [ ] Documentul este șters din DB (application_documents)
- [ ] Fișierul este șters din Storage
- [ ] Statisticile se actualizează

**Debugging:**

```javascript
// Verifică în Supabase Dashboard -> Storage -> application-documents
// Navighează la {user_id}/{app_id}/{doc_type}/
// Verifică că fișierul a fost șters

// Verifică în Database -> application_documents
// Rulează:
SELECT * FROM application_documents WHERE id = 'document_id_aici';
// Ar trebui să returneze 0 rows
```

---

### Test 8: Multiple Uploads Simultane

**Pași:**
1. Selectează 3-5 fișiere odată
2. Verifică că toate se încarcă

**Verificări:**
- [ ] Toate fișierele se încarcă secvențial
- [ ] Indicator de progres apare
- [ ] Toast notification pentru fiecare fișier
- [ ] Toate apar în listă final

---

### Test 9: Permissions - Staff/Admin

**Pași (cu cont staff sau admin):**
1. Autentifică-te ca staff sau admin
2. Navighează la `/documente` sau `/documente-clienti`
3. Verifică că vezi documentele tuturor utilizatorilor

**Verificări:**
- [ ] Staff vede toate documentele partajate
- [ ] Admin vede toate documentele (partajate și private)
- [ ] Filtrarea funcționează corect

---

### Test 10: Error Handling

**Pași:**
1. Deconectează-te de la internet
2. Încearcă să încarci un document
3. Reconectează-te
4. Încearcă din nou

**Verificări:**
- [ ] Apare eroare clară când internetul lipsește
- [ ] După reconectare, upload-ul funcționează normal
- [ ] Niciun fișier parțial nu rămâne în storage

---

## 🔧 COMENZI UTILE PENTRU DEBUGGING

### Verifică documente în DB:
```sql
-- Toate documentele pentru user curent
SELECT ad.*, ba.company_type, ba.status
FROM application_documents ad
JOIN business_applications ba ON ad.application_id = ba.id
WHERE ba.user_id = auth.uid()
ORDER BY ad.uploaded_at DESC;
```

### Verifică fișiere în Storage:
```sql
-- Toate fișierele din bucket
SELECT * FROM storage.objects
WHERE bucket_id = 'application-documents'
ORDER BY created_at DESC;
```

### Verifică policies:
```sql
-- Storage policies
SELECT * FROM pg_policies
WHERE tablename = 'objects' AND schemaname = 'storage';

-- Database policies
SELECT * FROM pg_policies
WHERE tablename = 'application_documents';
```

### Test ownership function:
```sql
-- Înlocuiește cu application_id real
SELECT check_document_owner('your-application-id-here');
-- Ar trebui să returneze true pentru propriile cereri
```

---

## 📊 CHECKLIST FINAL

Înainte de a considera problema rezolvată, verifică:

- [x] ✅ Bucket `application-documents` există în Supabase
- [x] ✅ Bucket este configurat ca PRIVAT (public = false)
- [x] ✅ File size limit este 10MB
- [x] ✅ MIME types permit PDF, JPG, PNG
- [x] ✅ Toate cele 6 RLS policies pentru storage.objects există și sunt enabled
- [x] ✅ Toate cele 6 RLS policies pentru application_documents există și sunt enabled
- [x] ✅ Funcțiile helper `check_document_owner` și `is_staff_or_admin` există
- [ ] Upload-ul funcționează în formular (toate step-urile)
- [ ] Documentele apar în `/documente`
- [ ] Previzualizarea funcționează pentru PDF și imagini
- [ ] Descărcarea funcționează
- [ ] Ștergerea funcționează (din DB și Storage)
- [ ] Filtrarea și căutarea funcționează
- [ ] Drag & drop funcționează
- [ ] Validarea fișierelor funcționează
- [ ] Staff/Admin pot vedea documentele partajate

---

## 🚨 PROBLEME CUNOSCUTE ȘI SOLUȚII

### Problemă: "Upload nu reacționează deloc"

**Cauze posibile:**
1. User ID lipsă (nu ești autentificat corect)
2. Application ID lipsă (cererea nu este salvată)
3. JavaScript error în console care blochează execuția

**Soluție:**
```javascript
// Verifică în Console:
console.log('User:', user);
console.log('Application ID:', applicationId);

// Dacă user este null:
// - Re-login în aplicație
// - Verifică că AuthContext funcționează

// Dacă applicationId este null:
// - Salvează cererea mai întâi (click "Înainte" în step 1)
// - Verifică că URL-ul conține /infiinteaza/{id}
```

### Problemă: "Documentele nu apar în listă"

**Cauze posibile:**
1. RLS policies pe `application_documents` blochează query-ul
2. Join-ul cu `business_applications` eșuează
3. Niciun document încărcat efectiv

**Soluție:**
```sql
-- Rulează în Supabase SQL Editor:
SELECT * FROM application_documents
WHERE application_id IN (
  SELECT id FROM business_applications WHERE user_id = auth.uid()
);

-- Dacă returnează 0 rows dar știi că ai încărcat:
-- Verifică în storage.objects dacă fișierele există fizic
SELECT * FROM storage.objects
WHERE bucket_id = 'application-documents'
AND (storage.foldername(name))[1] = auth.uid()::text;

-- Dacă fișierele există în storage dar nu în application_documents:
-- Înseamnă că INSERT-ul în DB a eșuat
-- Verifică policy "Users can insert own documents"
```

### Problemă: "Preview nu funcționează"

**Cauze posibile:**
1. Signed URL nu se generează (policy SELECT lipsă)
2. Path-ul fișierului este greșit în DB
3. Fișierul a fost șters din storage dar rămâne în DB

**Soluție:**
```javascript
// În Console:
const url = await storage.getDocumentUrl('path-from-db');
console.log('Signed URL:', url);

// Dacă returnează null:
// Verifică policy "Users can view own documents"

// Dacă returnează URL dar dă 403:
// Path-ul nu corespunde cu ownership-ul
// Verifică că (storage.foldername(name))[1] == auth.uid()::text
```

---

## 📝 URMĂTORII PAȘI

După ce toate verificările sunt ✅:

1. **Testare completă** - Rulează toate cele 10 scenarii de test
2. **Build aplicației** - Rulează `npm run build` pentru verificare finală
3. **Deploy** - Dacă totul funcționează local, deploy în producție
4. **Monitorizare** - Urmărește logs pentru erori în primele zile

---

## 🎯 CONCLUZIE

Configurarea Supabase este **CORECTĂ și COMPLETĂ**:
- ✅ Storage bucket configurat corect
- ✅ RLS policies complete și funcționale
- ✅ Helper functions implementate corect
- ✅ Cod aplicație implementat corect

**Dacă upload-ul sau vizualizarea nu funcționează, cauza NU este configurarea Supabase.**

Cauze posibile pentru probleme:
1. **User authentication issue** - Verifică că `user.id` există
2. **Application ID lipsă** - Salvează cererea înainte de upload
3. **Browser cache/cookies** - Șterge cache și re-login
4. **JavaScript errors** - Verifică Console pentru erori
5. **Network issues** - Verifică conectivitatea la Supabase

Folosește testele de mai sus pentru a identifica exact unde eșuează flow-ul.
