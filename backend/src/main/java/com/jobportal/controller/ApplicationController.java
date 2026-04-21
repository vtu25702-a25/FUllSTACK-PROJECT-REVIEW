package com.jobportal.controller;

import com.jobportal.model.Application;
import com.jobportal.model.ApplicationStatus;
import com.jobportal.model.Job;
import com.jobportal.model.User;
import com.jobportal.repository.ApplicationRepository;
import com.jobportal.repository.JobRepository;
import com.jobportal.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/applications")
public class ApplicationController {

    private final ApplicationRepository applicationRepository;
    private final JobRepository jobRepository;
    private final UserRepository userRepository;

    public ApplicationController(ApplicationRepository applicationRepository, JobRepository jobRepository, UserRepository userRepository) {
        this.applicationRepository = applicationRepository;
        this.jobRepository = jobRepository;
        this.userRepository = userRepository;
    }

    @PostMapping("/apply/{jobId}")
    public ResponseEntity<?> applyForJob(@PathVariable Long jobId, Authentication auth) {
        User applicant = userRepository.findByEmail(auth.getName()).orElseThrow();
        
        if (!"STUDENT".equals(applicant.getRole().name())) {
            return ResponseEntity.status(403).body("Only students can apply for jobs");
        }
        
        Job job = jobRepository.findById(jobId).orElseThrow();
        
        if (applicationRepository.existsByApplicantAndJob(applicant, job)) {
            return ResponseEntity.badRequest().body("Already applied for this job");
        }

        Application application = new Application();
        application.setApplicant(applicant);
        application.setJob(job);
        
        return ResponseEntity.ok(applicationRepository.save(application));
    }

    @GetMapping("/student")
    public ResponseEntity<?> getStudentApplications(Authentication auth) {
        User applicant = userRepository.findByEmail(auth.getName()).orElseThrow();
        return ResponseEntity.ok(applicationRepository.findByApplicant(applicant));
    }

    @GetMapping("/job/{jobId}")
    public ResponseEntity<?> getApplicationsForJob(@PathVariable Long jobId, Authentication auth) {
        User employer = userRepository.findByEmail(auth.getName()).orElseThrow();
        Job job = jobRepository.findById(jobId).orElseThrow();
        
        if (!job.getEmployer().getId().equals(employer.getId()) && !"ADMIN".equals(employer.getRole().name())) {
            return ResponseEntity.status(403).body("Not authorized to view these applications");
        }
        
        return ResponseEntity.ok(applicationRepository.findByJob(job));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> request, Authentication auth) {
        Application application = applicationRepository.findById(id).orElseThrow();
        User employer = userRepository.findByEmail(auth.getName()).orElseThrow();
        
        if (!application.getJob().getEmployer().getId().equals(employer.getId()) && !"ADMIN".equals(employer.getRole().name())) {
            return ResponseEntity.status(403).body("Not authorized");
        }
        
        application.setStatus(ApplicationStatus.valueOf(request.get("status")));
        return ResponseEntity.ok(applicationRepository.save(application));
    }
}
