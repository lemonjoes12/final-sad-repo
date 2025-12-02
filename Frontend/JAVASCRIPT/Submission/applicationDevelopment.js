// Frontend/JAVASCRIPT/Submission/applicationDevelopment.js

class ApplicationDevelopmentForm {
    constructor() {
        this.memberCount = 0;
        this.selectedPictures = [];
        this.qrCodeInstance = null;
        this.lastSubmittedProjectData = null;
        this.originalSubmitBtnState = null;
        this.QR_LIB_CDN = "https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js";
        this.focusTrapDeactivators = new WeakMap();
        
        this.init();
    }

    init() {
        console.log("🚀 Application Development Form initialized");
        
        // Wait a bit for DOM to be fully ready
        setTimeout(() => {
            this.initializeMembersTable();
            this.setupEventListeners();
            this.initializeSubmitFunctionality();
            this.addRealTimeValidation();
            this.setupGlobalEventListeners();
            this.testQRCodeFunctionality();
        }, 100);
    }

    // ===== MEMBER MANAGEMENT =====
    initializeMembersTable() {
        let addedMembersContainer = document.getElementById("addedMembersContainer");

        if (!addedMembersContainer) {
            const groupMembersSection = document.querySelector(".group-members-columns");
            if (!groupMembersSection) {
                console.error("Group members section not found");
                return null;
            }

            addedMembersContainer = document.createElement("div");
            addedMembersContainer.id = "addedMembersContainer";
            addedMembersContainer.className = "added-members-container";

            addedMembersContainer.innerHTML = `
                <table class="members-table">
                    <thead>
                        <tr>
                            <th>#</th>
                            <th>Full Name</th>
                            <th>Section</th>
                            <th>Email</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody id="membersTableBody"></tbody>
                </table>
            `;

            const additionalButtons = document.querySelector(".additional-buttons");
            if (additionalButtons && additionalButtons.parentNode === groupMembersSection) {
                groupMembersSection.insertBefore(addedMembersContainer, additionalButtons);
            } else {
                groupMembersSection.appendChild(addedMembersContainer);
            }
        }

        this.membersTableBody = document.getElementById("membersTableBody");
        return addedMembersContainer;
    }

    addTeamMember() {
        const fullNameInput = document.getElementById("groupFullName");
        const sectionInput = document.getElementById("groupSection");
        const emailInput = document.getElementById("groupEmail");

        if (!fullNameInput || !sectionInput || !emailInput) {
            console.error("Team member input fields not found");
            return;
        }

        const fullName = fullNameInput.value.trim();
        const section = sectionInput.value.trim();
        const email = emailInput.value.trim();

        if (!fullName || !section || !email) {
            this.showValidationError("Please fill in all fields");
            return;
        }

        if (!this.isValidEmail(email)) {
            this.showValidationError("Please enter a valid email address");
            return;
        }

        this.memberCount++;

        if (!this.membersTableBody) {
            console.error("Members table body not found");
            return;
        }

        const row = document.createElement("tr");
        row.className = "member-row";
        row.innerHTML = `
            <td>${this.memberCount}</td>
            <td>${this.escapeHtml(fullName)}</td>
            <td>${this.escapeHtml(section)}</td>
            <td>${this.escapeHtml(email)}</td>
            <td>
                <button type="button" class="remove-member-btn">Remove</button>
            </td>
        `;

        this.membersTableBody.appendChild(row);

        // Clear input fields
        fullNameInput.value = "";
        sectionInput.value = "";
        emailInput.value = "";

        // Add remove functionality
        const removeBtn = row.querySelector(".remove-member-btn");
        if (removeBtn) {
            removeBtn.addEventListener("click", () => {
                row.remove();
                this.updateMemberNumbers();
            });
        }

        console.log(`✅ Added team member: ${fullName}`);
    }

    updateMemberNumbers() {
        const rows = document.querySelectorAll("#membersTableBody tr");
        rows.forEach((row, index) => {
            if (row.cells && row.cells[0]) {
                row.cells[0].textContent = index + 1;
            }
        });
        this.memberCount = rows.length;
    }

    // ===== FILE UPLOAD FUNCTIONALITY =====
    setupFileUpload() {
        const uploadBtn = document.querySelector(".upload-btn");
        const uploadInput = document.getElementById("projPdfUpload");
        
        if (!uploadBtn || !uploadInput) {
            console.error("❌ PDF upload elements not found");
            return;
        }

        const pdfBtnText = uploadBtn.querySelector(".btn-text");
        const fileStatus = uploadBtn.querySelector(".file-status");

        uploadBtn.addEventListener("click", () => {
            console.log("📁 Opening file picker for PDF");
            uploadInput.click();
        });

        uploadInput.addEventListener("change", (e) => {
            const file = e.target.files?.[0];
            if (file) {
                const fileSize = (file.size / (1024 * 1024)).toFixed(2);
                if (fileStatus) {
                    fileStatus.textContent = `${file.name} (${fileSize} MB)`;
                    fileStatus.style.color = "#ffffff";
                }
                if (pdfBtnText) pdfBtnText.textContent = "Change File";
                uploadBtn.classList.add("has-file");
                
                console.log(`✅ PDF file selected: ${file.name}`);
            } else {
                if (fileStatus) {
                    fileStatus.textContent = "No file chosen";
                    fileStatus.style.color = "rgba(255,255,255,0.8)";
                }
                if (pdfBtnText) pdfBtnText.textContent = "Choose PDF File";
                uploadBtn.classList.remove("has-file");
            }
        });

        // Drag and drop functionality
        uploadBtn.addEventListener("dragover", (e) => {
            e.preventDefault();
            uploadBtn.style.background = "linear-gradient(135deg, #FF9800, #F57C00)";
        });

        uploadBtn.addEventListener("dragleave", (e) => {
            e.preventDefault();
            uploadBtn.style.background = uploadBtn.classList.contains("has-file") 
                ? "linear-gradient(135deg, #2196F3, #1976D2)" 
                : "linear-gradient(135deg, #4CAF50, #45a049)";
        });

        uploadBtn.addEventListener("drop", (e) => {
            e.preventDefault();
            const files = e.dataTransfer.files;
            if (files.length) {
                uploadInput.files = files;
                uploadInput.dispatchEvent(new Event("change"));
            }
        });
    }

    // ===== PICTURE UPLOAD FUNCTIONALITY =====
    setupPictureUpload() {
        const uploadPicturesBtn = document.getElementById("triggerPicsUpload");
        const pictureInput = document.getElementById("projPicsUpload");
        
        if (!uploadPicturesBtn || !pictureInput) {
            console.error("❌ Picture upload elements not found");
            return;
        }

        uploadPicturesBtn.addEventListener("click", () => {
            console.log("🖼️ Opening file picker for pictures");
            pictureInput.click();
        });

        pictureInput.addEventListener("change", (e) => {
            const files = Array.from(e.target.files || []);
            if (!files.length) {
                this.updatePictureUI();
                return;
            }

            this.selectedPictures = this.selectedPictures.concat(files);
            this.updatePictureUI();
            
            console.log(`✅ Added ${files.length} picture(s), total: ${this.selectedPictures.length}`);
        });

        // Drag and drop for pictures
        uploadPicturesBtn.addEventListener("dragover", (e) => {
            e.preventDefault();
            uploadPicturesBtn.style.background = "linear-gradient(135deg, #9C27B0, #7B1FA2)";
        });

        uploadPicturesBtn.addEventListener("dragleave", (e) => {
            e.preventDefault();
            this.updateButtonColor();
        });

        uploadPicturesBtn.addEventListener("drop", (e) => {
            e.preventDefault();
            const files = Array.from(e.dataTransfer.files || []);
            if (!files.length) return;
            
            this.selectedPictures = this.selectedPictures.concat(files);
            this.updatePictureUI();
        });
    }

    updatePictureUI() {
        const picturesPreview = document.getElementById("picsPreview");
        const uploadPicturesBtn = document.getElementById("triggerPicsUpload");
        const pictureStatus = uploadPicturesBtn?.querySelector(".picture-status");
        const picturesBtnText = uploadPicturesBtn?.querySelector(".btn-text");

        if (picturesPreview) picturesPreview.innerHTML = "";

        this.selectedPictures.forEach((file, index) => {
            const reader = new FileReader();
            reader.onload = (evt) => {
                const pictureItem = document.createElement("div");
                pictureItem.className = "picture-item";

                const img = document.createElement("img");
                img.src = evt.target.result;
                img.alt = "Preview";
                img.className = "preview-image";

                const removeBtn = document.createElement("button");
                removeBtn.type = "button";
                removeBtn.className = "remove-picture";
                removeBtn.setAttribute("data-index", String(index));
                removeBtn.innerHTML = "×";

                pictureItem.appendChild(img);
                pictureItem.appendChild(removeBtn);
                if (picturesPreview) picturesPreview.appendChild(pictureItem);

                // FIX: Use arrow function to maintain 'this' context
                removeBtn.addEventListener("click", (e) => {
                    const removeIndex = parseInt(e.target.getAttribute("data-index"));
                    if (!isNaN(removeIndex)) {
                        this.selectedPictures.splice(removeIndex, 1);
                        this.updatePictureUI();
                        console.log(`🗑️ Removed picture at index ${removeIndex}`);
                    }
                });
            };
            reader.readAsDataURL(file);
        });

        const total = this.selectedPictures.length;
        if (pictureStatus) pictureStatus.textContent = `${total} picture(s) selected`;
        
        if (picturesBtnText) {
            picturesBtnText.textContent = total > 0 ? "Add More Pictures" : "Choose Pictures";
            uploadPicturesBtn.disabled = false;
            uploadPicturesBtn.style.opacity = "1";
            uploadPicturesBtn.style.cursor = "pointer";
        }

        this.updateButtonColor();
    }

    updateButtonColor() {
        const uploadPicturesBtn = document.getElementById("triggerPicsUpload");
        if (!uploadPicturesBtn) return;
        
        uploadPicturesBtn.classList.remove('requirements-met', 'requirements-not-met');
    }

    // ===== FORM SUBMISSION FUNCTIONALITY =====
    initializeSubmitFunctionality() {
        const submitProjectBtn = document.getElementById("btnSubmitProject");
        
        if (submitProjectBtn) {
            this.originalSubmitBtnState = {
                html: submitProjectBtn.innerHTML,
                disabled: submitProjectBtn.disabled
            };
            
            submitProjectBtn.addEventListener("click", (e) => {
                e.preventDefault();
                console.log("📤 Submit button clicked");
                this.openSubmitPopup();
            });
        } else {
            console.error("❌ Submit button not found");
        }

        this.setupPopupButtons();
        this.setupPopupCloseButtons();
    }

    setupPopupButtons() {
        // Submit popup buttons
        const confirmSubmitBtn = document.querySelector(".confirm-submit");
        const cancelSubmitBtn = document.querySelector(".cancel-submit");

        if (confirmSubmitBtn) {
            confirmSubmitBtn.addEventListener("click", () => this.performSubmit());
        }

        if (cancelSubmitBtn) {
            cancelSubmitBtn.addEventListener("click", () => this.closeSubmitPopup());
        }

        // Success popup buttons
        const confirmSuccessBtn = document.querySelector(".confirm-success");
        const generateQrBtn = document.getElementById("btnGenerateQr");

        if (confirmSuccessBtn) {
            confirmSuccessBtn.addEventListener("click", () => {
                this.closeSubmitSuccess();
                this.lastSubmittedProjectData = null;
                this.clearAllTextFields();
                this.resetSubmitButton();
                console.log("✅ Starting new submission");
            });
        }

        if (generateQrBtn) {
            generateQrBtn.addEventListener("click", async () => {
                this.closeSubmitSuccess();
                await this.generateQRCode(this.lastSubmittedProjectData);
                this.resetSubmitButton();
            });
        }

        // QR popup buttons
        const closeQrBtn = document.getElementById("btnCloseQr");
        const downloadQrBtn = document.getElementById("btnDownloadQr");
        const skipQrBtn = document.getElementById("btnSkipQr");

        if (closeQrBtn) closeQrBtn.addEventListener("click", () => this.closeQRPopup());
        if (downloadQrBtn) downloadQrBtn.addEventListener("click", () => this.downloadQRCode());
        if (skipQrBtn) {
            skipQrBtn.addEventListener("click", () => {
                this.closeQRPopup();
                setTimeout(() => this.openSubmitSuccess(), 250);
            });
        }

        // Validation popup close button
        const closeErrorBtn = document.querySelector(".close-error-btn");
        if (closeErrorBtn) {
            closeErrorBtn.addEventListener("click", () => this.closeValidationPopup());
        }
    }

    setupPopupCloseButtons() {
        // Add close functionality to all popup close buttons
        const closeButtons = document.querySelectorAll('.close-btn');
        closeButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const popup = btn.closest('.popup-overlay');
                if (popup) {
                    popup.classList.remove('show');
                    popup.setAttribute('aria-hidden', 'true');
                    this.deactivateFocusTrapFor(popup);
                }
            });
        });

        // Close popups when clicking outside content
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('popup-overlay')) {
                e.target.classList.remove('show');
                e.target.setAttribute('aria-hidden', 'true');
                this.deactivateFocusTrapFor(e.target);
            }
        });
    }

    // ===== EVENT LISTENERS SETUP =====
    setupEventListeners() {
        console.log("🔧 Setting up event listeners...");
        
        // Add member button
        const addMemberBtn = document.getElementById("btnAddGroupMember");
        if (addMemberBtn) {
            addMemberBtn.addEventListener("click", () => this.addTeamMember());
            console.log("✅ Add member button listener added");
        } else {
            console.error("❌ Add member button not found");
        }

        // File uploads
        this.setupFileUpload();
        this.setupPictureUpload();
        
        console.log("✅ All event listeners setup complete");
    }

    // ===== VALIDATION FUNCTIONS =====
    addRealTimeValidation() {
        const requiredFields = ["projProfessor", "projTitle", "projYear", "projAbstract"];
        requiredFields.forEach((id) => {
            const el = document.getElementById(id);
            if (!el) return;
            el.addEventListener("input", () => this.validateField(el));
            el.addEventListener("blur", () => this.validateField(el));
        });
        
        const addMemberBtn = document.getElementById("btnAddGroupMember");
        if (addMemberBtn) {
            addMemberBtn.addEventListener("click", () => setTimeout(() => this.validateTeamMembers(), 120));
        }

        // Abstract counter
        this.initAbstractCounter();
    }

    initAbstractCounter() {
        const abstractField = document.getElementById("projAbstract");
        if (!abstractField) return;
        
        this.validateAbstractLength(abstractField);
        abstractField.addEventListener("input", () => {
            this.validateAbstractLength(abstractField);
        });
        
        abstractField.addEventListener("keydown", (e) => {
            const maxLength = 500;
            const currentLength = e.target.value.length;
            if (["Backspace","Delete","ArrowLeft","ArrowRight","Tab"].includes(e.key) || e.ctrlKey || e.metaKey) return true;
            if (currentLength >= maxLength) {
                e.preventDefault();
                return false;
            }
        });
    }

    validateField(field) {
        if (!field) return true;
        const value = field.value.trim();
        const fieldName = field.getAttribute("data-field-name") || field.id;

        field.classList.remove("error-field");
        const existingError = field.parentNode?.querySelector(".field-error");
        if (existingError) existingError.remove();

        if (!value) {
            field.classList.add("error-field");
            const errorElement = document.createElement("div");
            errorElement.className = "field-error";
            errorElement.innerHTML = `<i class="fas fa-exclamation-circle"></i> ${this.getFieldDisplayName(fieldName)} is required`;
            field.parentNode?.appendChild(errorElement);
            return false;
        }
        return true;
    }

    validateTeamMembers() {
        const teamMembers = document.querySelectorAll("#membersTableBody tr");
        const teamMembersSection = document.querySelector(".group-members-columns");
        if (!teamMembersSection) return teamMembers.length > 0;
        
        const existingError = teamMembersSection.querySelector(".team-members-error");
        if (existingError) existingError.remove();
        
        if (teamMembers.length === 0) {
            const errorElement = document.createElement("div");
            errorElement.className = "team-members-error";
            errorElement.innerHTML = `<i class="fas fa-exclamation-circle"></i> Please add at least one team member`;
            teamMembersSection.appendChild(errorElement);
            return false;
        }
        return true;
    }

    validateAbstractLength(field) {
        if (!field) return true;
        const maxLength = 500;
        let currentLength = field.value.length;
        const container = field.closest(".form-group") || field.parentNode;
        let counter = container?.querySelector(".char-counter") ?? null;
        
        if (!counter && container) {
            counter = document.createElement("div");
            counter.className = "char-counter";
            container.appendChild(counter);
        }
        
        if (currentLength > maxLength) {
            field.value = field.value.substring(0, maxLength);
            currentLength = maxLength;
        }
        
        if (counter) counter.textContent = `${currentLength}/${maxLength}`;
        
        if (currentLength >= maxLength) {
            counter?.classList.add("limit-reached");
            counter?.classList.remove("near-limit");
            field.classList.add("error-field");
            return false;
        }
        
        if (currentLength > maxLength * 0.8) {
            counter?.classList.add("near-limit");
            counter?.classList.remove("limit-reached");
        } else {
            counter?.classList.remove("near-limit", "limit-reached");
        }
        
        field.classList.remove("error-field");
        return true;
    }

    // ===== POPUP MANAGEMENT =====
    openSubmitPopup() {
        const submitPopup = document.getElementById("popSubmitConfirm");
        if (!submitPopup) {
            console.error("❌ Submit popup not found");
            return;
        }
        
        const validationResult = this.validateFormBeforeSubmit();
        if (!validationResult.isValid) {
            this.showValidationError(validationResult.message);
            this.highlightInvalidFields(validationResult.invalidFields);
            return;
        }
        
        submitPopup.classList.add("show");
        submitPopup.setAttribute("aria-hidden", "false");
        this.enableFocusTrapFor(submitPopup);
        
        const cancelSubmitBtn = submitPopup.querySelector(".cancel-submit");
        if (cancelSubmitBtn) cancelSubmitBtn.focus();
        
        console.log("📋 Submit popup opened");
    }

    closeSubmitPopup() {
        const submitPopup = document.getElementById("popSubmitConfirm");
        if (!submitPopup) return;
        submitPopup.classList.remove("show");
        submitPopup.setAttribute("aria-hidden", "true");
        this.deactivateFocusTrapFor(submitPopup);
        console.log("📋 Submit popup closed");
    }

    openSubmitSuccess() {
        const submitSuccess = document.getElementById("popSubmitSuccess");
        if (!submitSuccess) return;
        submitSuccess.classList.add("show");
        submitSuccess.setAttribute("aria-hidden", "false");
        this.enableFocusTrapFor(submitSuccess);
        
        const confirmBtn = submitSuccess.querySelector(".confirm-success");
        if (confirmBtn) confirmBtn.focus();
        
        console.log("🎉 Success popup opened");
    }

    closeSubmitSuccess() {
        const submitSuccess = document.getElementById("popSubmitSuccess");
        if (!submitSuccess) return;
        submitSuccess.classList.remove("show");
        submitSuccess.setAttribute("aria-hidden", "true");
        this.deactivateFocusTrapFor(submitSuccess);
        console.log("🎉 Success popup closed");
    }

    openQRPopup() {
        const qrPopup = document.getElementById("popQrCode");
        if (!qrPopup) return;
        qrPopup.classList.add("show");
        qrPopup.setAttribute("aria-hidden", "false");
        this.enableFocusTrapFor(qrPopup);
        
        const closeBtn = qrPopup.querySelector("#btnCloseQr");
        if (closeBtn) closeBtn.focus();
        
        console.log("🔷 QR popup opened");
    }

    closeQRPopup() {
        const qrPopup = document.getElementById("popQrCode");
        if (!qrPopup) return;
        qrPopup.classList.remove("show");
        qrPopup.setAttribute("aria-hidden", "true");
        
        const display = document.getElementById("qrCodeBox");
        if (display) display.innerHTML = "";
        this.qrCodeInstance = null;
        this.deactivateFocusTrapFor(qrPopup);
        
        console.log("🔷 QR popup closed");
    }

    closeValidationPopup() {
        const validationPopup = document.getElementById("popValidation");
        if (!validationPopup) return;
        validationPopup.classList.remove("show");
        validationPopup.setAttribute("aria-hidden", "true");
        this.deactivateFocusTrapFor(validationPopup);
        console.log("❌ Validation popup closed");
    }

    // ===== FORM VALIDATION =====
    validateFormBeforeSubmit() {
        const professor = document.getElementById("projProfessor")?.value.trim() || "";
        const title = document.getElementById("projTitle")?.value.trim() || "";
        const year = document.getElementById("projYear")?.value.trim() || "";
        const abstract = document.getElementById("projAbstract")?.value.trim() || "";
        const teamMembers = document.querySelectorAll("#membersTableBody tr");
        
        const invalidFields = [];
        
        if (!professor) invalidFields.push({ field: "projProfessor", message: "Professor is required" });
        if (!title) invalidFields.push({ field: "projTitle", message: "Project Title is required" });
        if (!year) invalidFields.push({ field: "projYear", message: "Academic Year is required" });
        if (!abstract) invalidFields.push({ field: "projAbstract", message: "Abstract is required" });
        if (abstract && abstract.length > 500) invalidFields.push({ field: "projAbstract", message: "Abstract must be 500 characters or less" });
        if (teamMembers.length === 0) invalidFields.push({ field: "team-members", message: "At least one team member is required" });
        
        return {
            isValid: invalidFields.length === 0,
            message: invalidFields.length ? `Please fix the following issues:\n• ${invalidFields.map(f => f.message).join("\n• ")}` : "",
            invalidFields
        };
    }

    highlightInvalidFields(invalidFields) {
        document.querySelectorAll(".error-field").forEach(f => f.classList.remove("error-field"));
        document.querySelectorAll(".field-error, .length-error, .team-members-error").forEach(e => e.remove());
        
        invalidFields.forEach((invalid) => {
            switch (invalid.field) {
                case "projProfessor":
                case "projTitle":
                case "projYear":
                case "projAbstract": {
                    const fld = document.getElementById(invalid.field);
                    if (fld) {
                        fld.classList.add("error-field");
                        this.validateField(fld);
                    }
                    break;
                }
                case "team-members":
                    this.validateTeamMembers();
                    break;
            }
        });
    }
async performSubmit() {
    const confirmSubmitBtn = document.querySelector(".confirm-submit");
    if (!confirmSubmitBtn) return;

    const originalText = confirmSubmitBtn.innerHTML;
    confirmSubmitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Submitting...';
    confirmSubmitBtn.disabled = true;

    const projectData = this.generateSimpleProjectData();

    // Create FormData
    const formData = new FormData();
    formData.append("capstoneRequest", new Blob([JSON.stringify(projectData)], { type: "application/json" }));

    // Append pictures
    const pictureFiles = document.getElementById("projPicsUpload")?.files;
    if (pictureFiles) {
        for (let i = 0; i < pictureFiles.length; i++) {
            formData.append("pictures", pictureFiles[i]);
        }
    }   

    // Append files
    const softFiles = document.getElementById("projPdfUpload")?.files;
    if (softFiles) {
        for (let i = 0; i < softFiles.length; i++) {
            formData.append("files", softFiles[i]);
        }
    }

    try {
       const response = await axios.post(
    "http://localhost:8080/api/capstone/submitCapstone",
    formData,
    { withCredentials: true }
);


        console.log("✅ Project submitted successfully:", response.data);
        this.lastSubmittedProjectData = projectData;
        this.closeSubmitPopup();
        this.openSubmitSuccess();
        this.clearAllTextFields();

    } catch (error) {
        alert("❌ Submission failed. Check console.");
        console.error(error.response?.data || error);
        

    } finally {
        confirmSubmitBtn.innerHTML = originalText;
        confirmSubmitBtn.disabled = false;
    }
}




    // ===== QR CODE FUNCTIONALITY =====
    async testQRCodeFunctionality() {
        try {
            await this.ensureQRCodeLibLoaded();
            const testDiv = document.createElement("div");
            try {
                new window.QRCode(testDiv, { text: "test", width: 64, height: 64 });
                console.log("✅ QR Code functionality test passed");
                return true;
            } catch (err) {
                console.error("❌ QR Code creation failed:", err);
                return false;
            }
        } catch (err) {
            console.warn("QRCode lib not available:", err);
            return false;
        }
    }

    async ensureQRCodeLibLoaded() {
        return new Promise((resolve, reject) => {
            if (typeof window.QRCode !== "undefined") return resolve(window.QRCode);

            const existing = Array.from(document.scripts).find(s => s.src && s.src.includes("qrcode.min.js"));
            if (existing) {
                existing.addEventListener("load", () => resolve(window.QRCode));
                existing.addEventListener("error", () => reject(new Error("Failed to load QRCode library")));
                return;
            }

            const script = document.createElement("script");
            script.src = this.QR_LIB_CDN;
            script.async = true;
            script.onload = () => {
                if (typeof window.QRCode !== "undefined") resolve(window.QRCode);
                else reject(new Error("QRCode library loaded but global QRCode not present"));
            };
            script.onerror = () => reject(new Error("Failed to load QRCode library"));
            document.head.appendChild(script);
        });
    }

    async generateQRCode(projectData = null) {
        const qrCodeDisplay = document.getElementById("qrCodeBox");
        if (!qrCodeDisplay) {
            console.error("❌ QR display element not found");
            return;
        }

        try {
            await this.ensureQRCodeLibLoaded();
        } catch (err) {
            this.showValidationError("Unable to load QR generator. Please check your connection.");
            console.error("❌ QR library load failed:", err);
            return;
        }

        qrCodeDisplay.innerHTML = '<div class="qr-loading">Generating QR Code...</div>';
        
        try {
            const projectDataToUse = projectData || this.generateSimpleProjectData();
            const qrUrl = this.generateAccessibleURL(projectDataToUse);

            qrCodeDisplay.innerHTML = "";
            this.qrCodeInstance = new window.QRCode(qrCodeDisplay, {
                text: qrUrl,
                width: 350,
                height: 350,
                colorDark: "#000000",
                colorLight: "#ffffff",
                correctLevel: window.QRCode.CorrectLevel?.Q ?? 3,
                margin: 8
            });

            this.openQRPopup();
            console.log("🔷 QR Code generated successfully");
        } catch (err) {
            qrCodeDisplay.innerHTML = '<div class="qr-error">Error generating QR Code.</div>';
            console.error("❌ QR generation error:", err);
        }
    }

    async downloadQRCode() {
        const container = document.getElementById("qrCodeBox");
        if (!container) {
            alert("Generate the QR Code first!");
            return;
        }

        const canvas = container.querySelector("canvas");
        const img = container.querySelector("img");

        if (canvas) {
            const link = document.createElement("a");
            link.download = "capstone-project-qr.png";
            link.href = canvas.toDataURL("image/png");
            link.click();
            console.log("📥 QR Code downloaded");
            return;
        }

        if (img) {
            const link = document.createElement("a");
            link.download = "capstone-project-qr.png";
            link.href = img.src;
            link.click();
            console.log("📥 QR Code downloaded");
            return;
        }

        alert("No QR Code available to download.");
    }

    // ===== HELPER METHODS =====
    escapeHtml(str) {
        return String(str)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    getFieldDisplayName(fieldId) {
        const map = {
            projProfessor: "Professor",
            projTitle: "Project Title",
            projYear: "Academic Year",
            projAbstract: "Abstract"
        };
        return map[fieldId] || fieldId;
    }

    showValidationError(message) {
        const validationPopup = document.getElementById("popValidation");
        if (validationPopup && validationPopup.querySelector("#validationMessage")) {
            validationPopup.querySelector("#validationMessage").textContent = message;
            validationPopup.classList.add("show");
            validationPopup.setAttribute("aria-hidden", "false");
        } else {
            alert(message);
        }
    }

    resetSubmitButton() {
        const submitProjectBtn = document.getElementById("btnSubmitProject");
        if (submitProjectBtn && this.originalSubmitBtnState) {
            submitProjectBtn.innerHTML = this.originalSubmitBtnState.html;
            submitProjectBtn.disabled = this.originalSubmitBtnState.disabled;
        }
    }

    clearAllTextFields() {
        // Clear form fields
        const capstoneForm = document.getElementById("capstoneForm");
        if (capstoneForm) capstoneForm.reset();
        
        // Clear specific fields
        ["projProfessor","projTitle","projYear","projAbstract","groupFullName","groupSection","groupEmail"].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.value = "";
        });
        
        // Clear members table
        if (this.membersTableBody) this.membersTableBody.innerHTML = "";
        this.memberCount = 0;
        
        // Reset file upload
        const fileStatus = document.querySelector(".file-status");
        const pdfBtnText = document.querySelector(".upload-btn .btn-text");
        const uploadBtn = document.querySelector(".upload-btn");
        const uploadInput = document.getElementById("projPdfUpload");
        
        if (fileStatus) fileStatus.textContent = "No file chosen";
        if (pdfBtnText) pdfBtnText.textContent = "Choose PDF File";
        if (uploadBtn) uploadBtn.classList.remove("has-file");
        if (uploadInput) uploadInput.value = "";
        
        // Reset pictures
        this.selectedPictures = [];
        const picturesPreview = document.getElementById("picsPreview");
        const pictureInput = document.getElementById("projPicsUpload");
        
        if (picturesPreview) picturesPreview.innerHTML = "";
        if (pictureInput) pictureInput.value = "";
        
        // Update picture UI
        const pictureStatusEls = document.querySelectorAll(".picture-status");
        pictureStatusEls.forEach(el => el.textContent = "No pictures chosen");
        
        const uploadPicturesBtn = document.getElementById("triggerPicsUpload");
        if (uploadPicturesBtn) {
            const picturesBtnTextEl = uploadPicturesBtn.querySelector(".btn-text");
            if (picturesBtnTextEl) picturesBtnTextEl.textContent = "Choose Pictures";
            uploadPicturesBtn.classList.remove("requirements-met");
        }
        
        // Reset errors
        document.querySelectorAll(".error-field").forEach(f => f.classList.remove("error-field"));
        document.querySelectorAll(".field-error, .length-error, .char-counter, .team-members-error").forEach(e => e.remove());
        
        this.showClearSuccessNotification();
        console.log("🧹 Form cleared successfully");
    }

    showClearSuccessNotification() {
        const notification = document.getElementById("msgClearSuccess");
        if (!notification) return;
        
        notification.style.display = "block";
        setTimeout(() => notification.classList.add("show"), 10);
        
        setTimeout(() => {
            notification.classList.remove("show");
            setTimeout(() => {
                notification.style.display = "none";
            }, 500);
        }, 4000);
    }

    generateSimpleProjectData() {
    const title = document.getElementById("projTitle")?.value || "Untitled";
    const professor = document.getElementById("projProfessor")?.value || "Unknown";
    const year = Number(document.getElementById("projYear")?.value) || new Date().getFullYear();
    const abstract = document.getElementById("projAbstract")?.value || "No abstract";

    const students = [];
    const rows = document.querySelectorAll("#membersTableBody tr");
    rows.forEach((row) => {
        const cells = row.querySelectorAll("td");
        if (cells.length >= 4) {
           students.push({
            name: cells[1].textContent.trim(),          // Full Name
            courseSection: cells[2].textContent.trim(), // Section
            email: cells[3].textContent.trim()          // Email
        });

        }
    });

    return {
        title,
        year,
        abstractDescription: abstract,
        professor,
        capstoneStatus: "PENDING", // default status
        categoryId: 1,             // change according to your UI selection
        students                    // matches backend's StudentRequest[]
    };
}

    generateAccessibleURL(projectData) {
        const ip = "192.168.100.58";
        const port = "5501";
        const compressed = {
            t: projectData.title?.slice(0, 100),
            p: projectData.professor?.slice(0, 50),
            y: projectData.year,
            a: projectData.abstract?.slice(0, 300),
            m: projectData.members,
            id: projectData.id
        };
        const encoded = encodeURIComponent(JSON.stringify(compressed));
        return `http://${ip}:${port}/Frontend/HTML/DisplayQrCode.html?data=${encoded}`;
    }

    // ===== FOCUS TRAP MANAGEMENT =====
    isVisible(el) {
        if (!el) return false;
        return !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length);
    }

    activateFocusTrap(modal) {
        if (!modal) return () => {};
        
        const focusableSelector = 'a[href], area[href], input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), [tabindex]:not([tabindex="-1"])';
        
        modal.setAttribute("tabindex", "-1");
        modal.focus();

        const getFocusable = () => {
            return Array.from(modal.querySelectorAll(focusableSelector)).filter(this.isVisible);
        };

        const keyHandler = (e) => {
            if (e.key === "Tab") {
                const focusable = getFocusable();
                if (!focusable.length) {
                    e.preventDefault();
                    return;
                }
                const first = focusable[0];
                const last = focusable[focusable.length - 1];
                
                if (e.shiftKey) {
                    if (document.activeElement === first || document.activeElement === modal) {
                        e.preventDefault();
                        last.focus();
                    }
                } else {
                    if (document.activeElement === last || document.activeElement === modal) {
                        e.preventDefault();
                        first.focus();
                    }
                }
            }
        };

        modal.addEventListener("keydown", keyHandler);
        
        return () => {
            modal.removeEventListener("keydown", keyHandler);
            modal.removeAttribute("tabindex");
        };
    }

    enableFocusTrapFor(modal) {
        if (!modal) return;
        const existing = this.focusTrapDeactivators.get(modal);
        if (existing) existing();
        const deact = this.activateFocusTrap(modal);
        this.focusTrapDeactivators.set(modal, deact);
    }

    deactivateFocusTrapFor(modal) {
        if (!modal) return;
        const deact = this.focusTrapDeactivators.get(modal);
        if (typeof deact === "function") {
            deact();
            this.focusTrapDeactivators.delete(modal);
        }
    }

    // ===== GLOBAL EVENT LISTENERS =====
    setupGlobalEventListeners() {
        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape") {
                this.closeSubmitPopup();
                this.closeSubmitSuccess();
                this.closeQRPopup();
                this.closeValidationPopup();
            }
        });
    }
}

// Initialize the form when script loads
document.addEventListener('DOMContentLoaded', function() {
    // Check if we're on the application development page
    if (document.querySelector('.form-container')) {
        window.appDevForm = new ApplicationDevelopmentForm();
        console.log("🎯 Application Development Form initialized successfully!");
    }
});

// For dynamic loading
if (typeof window.initializeApplicationDevelopment === 'undefined') {
    window.initializeApplicationDevelopment = function() {
        return new ApplicationDevelopmentForm();
    };
}