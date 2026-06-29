package utils

import (
	"strings"

	"github.com/gofiber/fiber/v2"
	"github.com/golang-jwt/jwt/v5"
)

func AuthMiddleware(jwtUtils *JWTUtils) fiber.Handler {
	return func(c *fiber.Ctx) error {
		authHeader := c.Get("Authorization")
		tokenString := ""

		if authHeader != "" {
			// Extract token from "Bearer <token>"
			tokenParts := strings.Split(authHeader, " ")
			if len(tokenParts) != 2 || tokenParts[0] != "Bearer" {
				return ErrorResponse(c, fiber.StatusUnauthorized, "Invalid authorization header format")
			}
			tokenString = tokenParts[1]
		} else {
			tokenString = c.Cookies("auth_token")
		}

		if tokenString == "" {
			return ErrorResponse(c, fiber.StatusUnauthorized, "Authentication token required")
		}

		// Validate token
		claims, err := jwtUtils.ValidateToken(tokenString)
		if err != nil {
			return ErrorResponse(c, fiber.StatusUnauthorized, "Invalid token")
		}
		if tokenType, ok := claims["type"].(string); ok && tokenType == "refresh" {
			return ErrorResponse(c, fiber.StatusUnauthorized, "Invalid token type")
		}

		// Set user info to context
		c.Locals("user", claims)

		// Extract user ID from claims and set it separately
		if idPegawai, ok := claims["id_pegawai"]; ok {
			// Convert to int64 (JWT claims use float64 for numbers)
			switch v := idPegawai.(type) {
			case float64:
				c.Locals("user_id", int64(v))
			case int64:
				c.Locals("user_id", v)
			case int:
				c.Locals("user_id", int64(v))
			default:
				c.Locals("user_id", idPegawai)
			}
		}

		return c.Next()
	}
}

func RoleMiddleware(requiredRoles ...string) fiber.Handler {
	return func(c *fiber.Ctx) error {
		user := c.Locals("user")
		if user == nil {
			return ErrorResponse(c, fiber.StatusUnauthorized, "Unauthorized")
		}

		claims, ok := user.(jwt.MapClaims)
		if !ok {
			return ErrorResponse(c, fiber.StatusUnauthorized, "Invalid token")
		}

		rolesInterface, ok := claims["roles"].([]interface{})
		if !ok {
			return ErrorResponse(c, fiber.StatusUnauthorized, "Invalid token roles")
		}

		var roles []string
		for _, role := range rolesInterface {
			if roleStr, ok := role.(string); ok {
				roles = append(roles, roleStr)
			}
		}

		// Check if user has required role
		if !hasAnyRole(roles, requiredRoles) {
			return ErrorResponse(c, fiber.StatusForbidden, "Insufficient permissions")
		}

		return c.Next()
	}
}

func hasAnyRole(userRoles []string, requiredRoles []string) bool {
	if len(requiredRoles) == 0 {
		return true
	}

	for _, requiredRole := range requiredRoles {
		for _, userRole := range userRoles {
			if strings.EqualFold(userRole, requiredRole) {
				return true
			}
		}
	}
	return false
}

func GetUserFromContext(c *fiber.Ctx) (jwt.MapClaims, error) {
	user := c.Locals("user")
	if user == nil {
		return nil, fiber.NewError(fiber.StatusUnauthorized, "Unauthorized")
	}

	claims, ok := user.(jwt.MapClaims)
	if !ok {
		return nil, fiber.NewError(fiber.StatusUnauthorized, "Invalid token")
	}

	return claims, nil
}

func GetUserIDFromContext(c *fiber.Ctx) (int64, error) {
	claims, err := GetUserFromContext(c)
	if err != nil {
		return 0, err
	}

	idPegawaiFloat, ok := claims["id_pegawai"].(float64)
	if !ok {
		return 0, fiber.NewError(fiber.StatusUnauthorized, "Invalid token")
	}

	return int64(idPegawaiFloat), nil
}

func GetUserRolesFromContext(c *fiber.Ctx) ([]string, error) {
	claims, err := GetUserFromContext(c)
	if err != nil {
		return nil, err
	}

	rolesInterface, ok := claims["roles"].([]interface{})
	if !ok {
		return nil, fiber.NewError(fiber.StatusUnauthorized, "Invalid token roles")
	}

	var roles []string
	for _, role := range rolesInterface {
		if roleStr, ok := role.(string); ok {
			roles = append(roles, roleStr)
		}
	}

	return roles, nil
}
