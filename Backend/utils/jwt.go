package utils

import (
	"crypto/rand"
	"encoding/hex"
	"errors"
	"os"
	"time"

	"github.com/golang-jwt/jwt/v5"
)

// generateJTI generates a unique JWT ID for token rotation
func generateJTI() string {
	bytes := make([]byte, 16)
	rand.Read(bytes)
	return hex.EncodeToString(bytes)
}

type JWTUtils struct {
	secretKey []byte
}

func NewJWTUtils() *JWTUtils {
	secret := os.Getenv("JWT_SECRET")
	if secret == "" {
		panic("JWT_SECRET environment variable is required")
	}
	return &JWTUtils{
		secretKey: []byte(secret),
	}
}

func (j *JWTUtils) GenerateToken(idPegawai int64, nip string, roles []string) (string, int64, error) {
	expirationTime := time.Now().Add(15 * time.Minute) // 15 minutes - security best practice

	claims := jwt.MapClaims{
		"id_pegawai": idPegawai,
		"nip":        nip,
		"roles":      roles,
		"exp":        expirationTime.Unix(),
		"iat":        time.Now().Unix(),
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	tokenString, err := token.SignedString(j.secretKey)
	if err != nil {
		return "", 0, err
	}

	return tokenString, expirationTime.Unix(), nil
}

func (j *JWTUtils) GenerateRefreshToken(idPegawai int64, nip string, roles []string) (string, int64, error) {
	// Refresh token lasts shorter (24 hours) for better security
	expirationTime := time.Now().Add(24 * time.Hour) // 24 hours

	claims := jwt.MapClaims{
		"id_pegawai": idPegawai,
		"nip":        nip,
		"roles":      roles,
		"exp":        expirationTime.Unix(),
		"iat":        time.Now().Unix(),
		"type":       "refresh",     // Mark as refresh token
		"jti":        generateJTI(), // Unique identifier for token rotation
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	tokenString, err := token.SignedString(j.secretKey)
	if err != nil {
		return "", 0, err
	}

	return tokenString, expirationTime.Unix(), nil
}

func (j *JWTUtils) ValidateToken(tokenString string) (jwt.MapClaims, error) {
	token, err := jwt.Parse(tokenString, func(token *jwt.Token) (interface{}, error) {
		if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, errors.New("unexpected signing method")
		}
		return j.secretKey, nil
	})

	if err != nil {
		return nil, err
	}

	if claims, ok := token.Claims.(jwt.MapClaims); ok && token.Valid {
		return claims, nil
	}

	return nil, errors.New("invalid token")
}

func (j *JWTUtils) ExtractClaims(tokenString string) (idPegawai int64, nip string, roles []string, err error) {
	claims, err := j.ValidateToken(tokenString)
	if err != nil {
		return 0, "", nil, err
	}

	idPegawaiFloat, ok := claims["id_pegawai"].(float64)
	if !ok {
		return 0, "", nil, errors.New("invalid id_pegawai claim")
	}
	idPegawai = int64(idPegawaiFloat)

	nip, ok = claims["nip"].(string)
	if !ok {
		return 0, "", nil, errors.New("invalid nip claim")
	}

	rolesInterface, ok := claims["roles"].([]interface{})
	if !ok {
		return 0, "", nil, errors.New("invalid roles claim")
	}

	for _, role := range rolesInterface {
		if roleStr, ok := role.(string); ok {
			roles = append(roles, roleStr)
		}
	}

	return idPegawai, nip, roles, nil
}
