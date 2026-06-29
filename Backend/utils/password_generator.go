package utils

import (
	"fmt"
	"log"
)

// GeneratePasswordHash generates bcrypt hash for testing
func GeneratePasswordHash(password string) (string, error) {
	hash, err := HashPassword(password)
	if err != nil {
		return "", err
	}

	fmt.Printf("Password: %s\n", password)
	fmt.Printf("Hash: %s\n", hash)

	// Test the hash
	err = CheckPassword(hash, password)
	if err != nil {
		log.Printf("Hash test failed: %v", err)
	} else {
		log.Printf("Hash test PASSED!")
	}

	return hash, nil
}
