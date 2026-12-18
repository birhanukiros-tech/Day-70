# Addis Eats API — Design Review

**Review date:** December 15, 2026  
**Reviewed document:** DESIGN.md

## Question 1: How will application data survive a server restart?

**Answer:** DESIGN.md identifies that the current repositories use in-memory storage and that persistent database integration is planned for Module 5.

**Review result:** Partially answered. The future database schema, migrations, and deployment details are not yet defined.

## Question 2: What exact permissions does each user role have?

**Answer:** DESIGN.md describes JWT authentication, role-based authorization, and order ownership policies.

**Review result:** Partially answered. A complete permission matrix for customers, restaurant owners, couriers, and staff is still needed.

## Question 3: How are uploaded images safely managed and cleaned up?

**Answer:** DESIGN.md mentions image storage and background cleanup, but does not fully explain the upload lifecycle.

**Review result:** Unanswered. The document needs more detail about orphan detection, cleanup failures, and verification under realistic upload volumes.

## Review Summary

The design document explains the main architecture and current limitations. The three questions identify areas that need more detail before production deployment or future database integration.