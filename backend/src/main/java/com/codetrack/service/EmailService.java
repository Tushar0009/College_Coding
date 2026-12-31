package com.codetrack.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    private final JavaMailSender mailSender;
    private final String mailHost;
    private final String mailFrom;

    public EmailService(
            ObjectProvider<JavaMailSender> mailSenderProvider,
            @Value("${spring.mail.host:}") String mailHost,
            @Value("${app.email.from:noreply@codetrack.edu}") String mailFrom) {
        this.mailSender = mailSenderProvider.getIfAvailable();
        this.mailHost = mailHost;
        this.mailFrom = mailFrom;
    }

    public boolean isEmailConfigured() {
        return mailSender != null && mailHost != null && !mailHost.isBlank();
    }

    public boolean sendEmail(String to, String subject, String body) {
        if (!isEmailConfigured()) {
            log.info("SMTP not configured. Simulated email to [{}] | Subject: [{}] | Body: {}", to, subject, body);
            return false;
        }
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(mailFrom);
            message.setTo(to);
            message.setSubject(subject);
            message.setText(body);
            mailSender.send(message);
            return true;
        } catch (Exception ex) {
            log.warn("Failed to send email to {}: {}", to, ex.getMessage());
            return false;
        }
    }
}
