package com.example.Com.LibraryFlow.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "books")
public class Book {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;
    private String author;
    private String category;
    private int availableCopies;
    private int totalCopies;
    private String image;

    public Book() {}

    public Book(String title, String author, String category, int availableCopies, int totalCopies, String image) {
        this.title = title;
        this.author = author;
        this.category = category;
        this.availableCopies = availableCopies;
        this.totalCopies = totalCopies;
        this.image = image;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getAuthor() { return author; }
    public void setAuthor(String author) { this.author = author; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public int getAvailableCopies() { return availableCopies; }
    public void setAvailableCopies(int availableCopies) { this.availableCopies = availableCopies; }

    public int getTotalCopies() { return totalCopies; }
    public void setTotalCopies(int totalCopies) { this.totalCopies = totalCopies; }

    public String getImage() { return image; }
    public void setImage(String image) { this.image = image; }
}