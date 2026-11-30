package com.example.customerservice.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

@Entity
@Table(name = "customers")
public class Customer {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @NotBlank @Size(max = 100)
    @Column(name = "full_name", nullable = false, length = 100)
    private String fullName;
    @NotBlank @Pattern(regexp = "^(0|\\+84)[0-9]{9,10}$")
    @Column(nullable = false, unique = true, length = 20)
    private String phone;
    @Email @Size(max = 120)
    @Column(length = 120)
    private String email;
    @NotBlank @Size(max = 255)
    @Column(nullable = false)
    private String address;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }
}
