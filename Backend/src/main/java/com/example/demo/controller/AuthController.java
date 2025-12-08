package com.example.demo.controller;

import com.example.demo.exception.EmailNotFoundException;
import com.example.demo.mapper.Mapper;
import com.example.demo.request.*;
import com.example.demo.response.AdminResponse;
import com.example.demo.serviceadmin.AuthService;
import com.example.demo.serviceadmin.ForgotPasswordService;
import com.example.demo.serviceadmin.ProfileService;
import com.example.demo.serviceadmin.ResetPasswordService;
import jakarta.servlet.http.HttpSession;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = {"http://localhost:5501", "http://127.0.0.1:5501", "http://192.168.100.4:5501"}, allowCredentials = "true")
public class AuthController {
    private final AuthService authService;
    private final ForgotPasswordService forgotPasswordService;
    private final ResetPasswordService resetPasswordService;
    private final ProfileService profileService;


    @Autowired
    public AuthController(AuthService authService, ForgotPasswordService forgotPasswordService, ResetPasswordService resetPasswordService, Mapper mapper, ProfileService profileService) {
        this.authService = authService;
        this.forgotPasswordService = forgotPasswordService;
        this.resetPasswordService = resetPasswordService;
        this.profileService = profileService;
    }
    @PostMapping("/signup")
    public ResponseEntity<String> signUp(@RequestBody AdminRequest adminRequest){
        authService.signUpAdmin(adminRequest);

        return ResponseEntity.ok("Signup Successful");
    }
    @PostMapping("/login")
    public ResponseEntity<AdminResponse> login(@RequestBody AdminRequest adminRequest, HttpSession session){
        AdminResponse response = authService.loginAdmin(adminRequest);

        session.setAttribute("LoggedInEmail",adminRequest.getEmail());
        session.setMaxInactiveInterval(1800);
        return ResponseEntity.ok(response);
    }
    @PostMapping("/forgotPassword")
    public ResponseEntity<Map<String, Object>> forgotPassword(@RequestBody ForgotPasswordRequest forgotPasswordRequest){
        Map<String, Object> response = new HashMap<>();
        try {
            forgotPasswordService.forgotPassword(forgotPasswordRequest);
            response.put("exists", true);
            response.put("message", "Reset code sent to your email");
            return ResponseEntity.ok(response);
        } catch (EmailNotFoundException ex) {
            response.put("exists", false);
            response.put("message", "Email not found in our system");
            return ResponseEntity.ok(response);
        }
    }

    @PostMapping("/resetPassword")
    public ResponseEntity<String> resetPassword(@RequestBody ResetPasswordRequest resetPasswordRequest){
        resetPasswordService.resetPassword(resetPasswordRequest);

        return  ResponseEntity.ok("Password Reset Successfully");
    }
    @GetMapping("/session")
    public ResponseEntity<String> getSession(HttpSession session){
        String loggedEmail =(String) session.getAttribute("LoggedInEmail");

        if (loggedEmail == null){
            return ResponseEntity.status(401).body("No Active session");
        }
        return ResponseEntity.ok("Logged In as " + loggedEmail);

    }
    @PostMapping("/change-password")
    public ResponseEntity<Map<String, String>> changePassword(
            @RequestBody ChangePasswordRequest changePasswordRequest,
            HttpSession session) {

        Map<String, String> response = new HashMap<>();

        String email = (String) session.getAttribute("LoggedInEmail");
        if (email == null){
            response.put("message", "not logged in");
            return ResponseEntity.status(401).body(response);
        }

        try {
            profileService.changePassword(email, changePasswordRequest);
            response.put("message", "Password Changed Successfully");
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            response.put("message", e.getMessage());
            return ResponseEntity.status(400).body(response);
        }
    }

    @PostMapping("/change-profile")
    public ResponseEntity<AdminResponse> changeProfile(@ModelAttribute UpdateProfileRequest updateProfileRequest) throws IOException {
        AdminResponse response = profileService.updateProfile(updateProfileRequest);
        return ResponseEntity.ok(response);
    }


}
