package main

import (
	"fmt"

	"golang.org/x/crypto/bcrypt"
)

func main() {
	password := "default"

	// Hash dari server
	serverHash := "$2a$10$Dpu3bnR7o6CA916YqkYoKe.1WZlY.PuW.K0RySFqWr9in5nt8haqG"

	fmt.Printf("Testing password: %s\n", password)
	fmt.Printf("Server hash: %s\n", serverHash)

	// Test hash
	err := bcrypt.CompareHashAndPassword([]byte(serverHash), []byte(password))
	if err == nil {
		fmt.Printf("Hash verification PASSED!\n")
	} else {
		fmt.Printf("Hash verification FAILED: %v\n", err)
	}
}
