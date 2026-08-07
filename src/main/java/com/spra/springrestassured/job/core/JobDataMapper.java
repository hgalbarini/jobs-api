package com.spra.springrestassured.job.core;

import org.springframework.stereotype.Component;

@Component
class JobDataMapper {
    public JobResponse mapJobToJobResponse(Job entity) {
        return JobResponse.builder()
                .id(entity.getId())
                .jobTitle(entity.getJobTitle())
                .description(entity.getDescription())
                .jobType(entity.getJobType())
                .datePosted(entity.getDatePosted())
                .jobLink(entity.getJobLink())
                .build();
    }

    public Job mapJobRequestToJob(JobRequest jobRequest) {
        return Job.builder()
                .jobTitle(jobRequest.jobTitle())
                .description(jobRequest.description())
                .jobType(jobRequest.jobType())
                .datePosted(jobRequest.datePosted())
                .jobLink(jobRequest.jobLink())
                .build();
    }
}
