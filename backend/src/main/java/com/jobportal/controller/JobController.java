package com.jobportal.controller;

import com.jobportal.model.Job;
import com.jobportal.model.User;
import com.jobportal.repository.JobRepository;
import com.jobportal.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/jobs")
public class JobController {

    private final JobRepository jobRepository;
    private final UserRepository userRepository;

    public JobController(JobRepository jobRepository, UserRepository userRepository) {
        this.jobRepository = jobRepository;
        this.userRepository = userRepository;
    }

    @GetMapping("/public")
    public List<Job> getAllJobs() {
        return jobRepository.findAll();
    }

    @GetMapping("/public/{id}")
    public ResponseEntity<?> getJobById(@PathVariable Long id) {
        return jobRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<?> createJob(@RequestBody Job job, Authentication auth) {
        User employer = userRepository.findByEmail(auth.getName()).orElseThrow();
        
        if (!"EMPLOYER".equals(employer.getRole().name()) && !"ADMIN".equals(employer.getRole().name())) {
            return ResponseEntity.status(403).body("Only employers can post jobs");
        }
        
        job.setEmployer(employer);
        return ResponseEntity.ok(jobRepository.save(job));
    }

    @GetMapping("/employer")
    public ResponseEntity<?> getEmployerJobs(Authentication auth) {
        User employer = userRepository.findByEmail(auth.getName()).orElseThrow();
        return ResponseEntity.ok(jobRepository.findByEmployer(employer));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteJob(@PathVariable Long id, Authentication auth) {
        Job job = jobRepository.findById(id).orElseThrow();
        User user = userRepository.findByEmail(auth.getName()).orElseThrow();
        
        if ("EMPLOYER".equals(user.getRole().name()) && job.getEmployer().getId().equals(user.getId()) || "ADMIN".equals(user.getRole().name())) {
            jobRepository.deleteById(id);
            return ResponseEntity.ok("Job deleted");
        }
        
        return ResponseEntity.status(403).body("Not authorized");
    }
}
