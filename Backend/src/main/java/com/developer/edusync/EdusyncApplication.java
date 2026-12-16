package com.developer.edusync;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cache.annotation.EnableCaching;

@SpringBootApplication
@EnableCaching
public class EdusyncApplication {

    public static void main(String[] args) {
        SpringApplication.run(EdusyncApplication.class, args);
    }
}