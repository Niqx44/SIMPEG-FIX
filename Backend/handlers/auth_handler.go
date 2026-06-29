package handlers

import (
	"simpeg-backend/models"
	"simpeg-backend/services"
	"simpeg-backend/utils"
	"time"

	"github.com/gofiber/fiber/v2"
	"github.com/golang-jwt/jwt/v5"
)

type AuthHandler struct {
	authService *services.AuthService
}

func NewAuthHandler(authService *services.AuthService) *AuthHandler {
	return &AuthHandler{authService: authService}
}

func (h *AuthHandler) Login(c *fiber.Ctx) error {
	var req models.LoginRequest
	if err := c.BodyParser(&req); err != nil {
		return utils.ValidationErrorResponse(c, "Invalid request body")
	}

	if req.NIP == "" {
		return utils.ValidationErrorResponse(c, "NIP is required")
	}
	if req.Password == "" {
		return utils.ValidationErrorResponse(c, "Password is required")
	}

	response, err := h.authService.Login(&req)
	if err != nil {
		if err.Error() == "invalid credentials" {
			return utils.ErrorResponse(c, fiber.StatusUnauthorized, "Invalid NIP or password")
		}
		if err.Error() == "account is inactive" {
			return utils.ErrorResponse(c, fiber.StatusForbidden, "Account is inactive")
		}
		return utils.InternalServerErrorResponse(c, "Login failed")
	}

	jwtUtils := utils.NewJWTUtils()
	refreshToken, _, _ := jwtUtils.GenerateRefreshToken(
		response.User.IDPegawai,
		response.User.NIP,
		response.Roles,
	)

	h.setSessionCookies(c, response.Token, refreshToken, response.Roles, response.User)

	return utils.SuccessResponse(c, fiber.StatusOK, "Login successful", response)
}

func (h *AuthHandler) GetProfile(c *fiber.Ctx) error {
	claims, err := getClaimsFromLocals(c)
	if err != nil {
		return utils.ErrorResponse(c, fiber.StatusUnauthorized, err.Error())
	}

	idPegawaiFloat, ok := claims["id_pegawai"].(float64)
	if !ok {
		return utils.ErrorResponse(c, fiber.StatusUnauthorized, "Invalid token")
	}

	profile, err := h.authService.GetUserProfile(int64(idPegawaiFloat))
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to get user profile")
	}
	if roles, ok := claimsToRoles(claims["roles"]); ok {
		profile.Roles = roles
	}

	return utils.SuccessResponse(c, fiber.StatusOK, "Profile retrieved successfully", profile)
}

func (h *AuthHandler) RefreshToken(c *fiber.Ctx) error {
	refreshToken := c.Cookies("refresh_token")
	if refreshToken == "" {
		return utils.ErrorResponse(c, fiber.StatusUnauthorized, "Refresh token required")
	}

	jwtUtils := utils.NewJWTUtils()
	claims, err := jwtUtils.ValidateToken(refreshToken)
	if err != nil {
		return utils.ErrorResponse(c, fiber.StatusUnauthorized, "Invalid refresh token")
	}

	tokenType, ok := claims["type"].(string)
	if !ok || tokenType != "refresh" {
		return utils.ErrorResponse(c, fiber.StatusUnauthorized, "Invalid token type")
	}

	idPegawaiFloat, ok := claims["id_pegawai"].(float64)
	if !ok {
		return utils.ErrorResponse(c, fiber.StatusUnauthorized, "Invalid token claims")
	}
	idPegawai := int64(idPegawaiFloat)

	nip, ok := claims["nip"].(string)
	if !ok {
		return utils.ErrorResponse(c, fiber.StatusUnauthorized, "Invalid token claims")
	}

	roles, ok := claimsToRoles(claims["roles"])
	if !ok {
		return utils.ErrorResponse(c, fiber.StatusUnauthorized, "Invalid token claims")
	}

	newToken, expireAt, err := jwtUtils.GenerateToken(idPegawai, nip, roles)
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to generate new token")
	}

	newRefreshToken, refreshExpireAt, err := jwtUtils.GenerateRefreshToken(idPegawai, nip, roles)
	if err != nil {
		return utils.InternalServerErrorResponse(c, "Failed to rotate refresh token")
	}

	h.setSessionCookies(c, newToken, newRefreshToken, roles, map[string]interface{}{
		"id_pegawai": idPegawai,
		"nip":        nip,
	})

	response := map[string]interface{}{
		"token":                    newToken,
		"expire_at":                expireAt,
		"refresh_token":            newRefreshToken,
		"refresh_token_expires_at": refreshExpireAt,
	}

	return utils.SuccessResponse(c, fiber.StatusOK, "Token refreshed successfully", response)
}

func (h *AuthHandler) ChangePassword(c *fiber.Ctx) error {
	claims, err := getClaimsFromLocals(c)
	if err != nil {
		return utils.ErrorResponse(c, fiber.StatusUnauthorized, err.Error())
	}

	idPegawaiFloat, ok := claims["id_pegawai"].(float64)
	if !ok {
		return utils.ErrorResponse(c, fiber.StatusUnauthorized, "Invalid token")
	}
	idPegawai := int64(idPegawaiFloat)

	var req models.ChangePasswordRequest
	if err := c.BodyParser(&req); err != nil {
		return utils.ValidationErrorResponse(c, "Invalid request body")
	}

	if req.CurrentPassword == "" {
		return utils.ValidationErrorResponse(c, "Current password is required")
	}
	if req.NewPassword == "" {
		return utils.ValidationErrorResponse(c, "New password is required")
	}
	if req.ConfirmPassword == "" {
		return utils.ValidationErrorResponse(c, "Password confirmation is required")
	}

	err = h.authService.ChangePassword(idPegawai, &req)
	if err != nil {
		if err.Error() == "user not found" {
			return utils.ErrorResponse(c, fiber.StatusNotFound, "User not found")
		}
		if err.Error() == "current password is incorrect" {
			return utils.ErrorResponse(c, fiber.StatusUnauthorized, "Current password is incorrect")
		}
		if err.Error() == "new password and confirmation do not match" {
			return utils.ValidationErrorResponse(c, "New password and confirmation do not match")
		}
		return utils.InternalServerErrorResponse(c, "Failed to change password")
	}

	return utils.SuccessResponse(c, fiber.StatusOK, "Password changed successfully", nil)
}

func (h *AuthHandler) Logout(c *fiber.Ctx) error {
	h.clearSessionCookies(c)
	return utils.SuccessResponse(c, fiber.StatusOK, "Logout successful", nil)
}

func (h *AuthHandler) setSessionCookies(c *fiber.Ctx, accessToken string, refreshToken string, roles []string, userData interface{}) {
	c.Cookie(&fiber.Cookie{
		Name:     "auth_token",
		Value:    accessToken,
		Path:     "/",
		MaxAge:   900,
		Secure:   false,
		HTTPOnly: true,
		SameSite: "lax",
	})

	c.Cookie(&fiber.Cookie{
		Name:     "refresh_token",
		Value:    refreshToken,
		Path:     "/",
		MaxAge:   86400,
		Secure:   false,
		HTTPOnly: true,
		SameSite: "lax",
	})

	rolesJSON, _ := utils.InterfaceToJSONString(roles)
	c.Cookie(&fiber.Cookie{
		Name:     "user_roles",
		Value:    rolesJSON,
		Path:     "/",
		MaxAge:   900,
		Secure:   false,
		HTTPOnly: true,
		SameSite: "lax",
	})

	userDataJSON, _ := utils.InterfaceToJSONString(userData)
	c.Cookie(&fiber.Cookie{
		Name:     "user_data",
		Value:    userDataJSON,
		Path:     "/",
		MaxAge:   900,
		Secure:   false,
		HTTPOnly: true,
		SameSite: "lax",
	})
}

func (h *AuthHandler) clearSessionCookies(c *fiber.Ctx) {
	expiredAt := time.Unix(0, 0)

	for _, cookie := range []struct {
		name     string
		httpOnly bool
	}{
		{name: "auth_token", httpOnly: true},
		{name: "refresh_token", httpOnly: true},
		{name: "user_roles", httpOnly: true},
		{name: "user_data", httpOnly: true},
	} {
		c.Cookie(&fiber.Cookie{
			Name:     cookie.name,
			Value:    "",
			Path:     "/",
			MaxAge:   -1,
			Expires:  expiredAt,
			Secure:   false,
			HTTPOnly: cookie.httpOnly,
			SameSite: "lax",
		})
	}
}

func getClaimsFromLocals(c *fiber.Ctx) (map[string]interface{}, error) {
	user := c.Locals("user")
	if user == nil {
		return nil, fiber.NewError(fiber.StatusUnauthorized, "Unauthorized")
	}

	if jwtClaims, ok := user.(jwt.MapClaims); ok {
		claims := make(map[string]interface{}, len(jwtClaims))
		for key, value := range jwtClaims {
			claims[key] = value
		}
		return claims, nil
	}

	if claims, ok := user.(map[string]interface{}); ok {
		return claims, nil
	}

	return nil, fiber.NewError(fiber.StatusUnauthorized, "Invalid token")
}

func claimsToRoles(value interface{}) ([]string, bool) {
	rolesInterface, ok := value.([]interface{})
	if !ok {
		return nil, false
	}

	roles := make([]string, 0, len(rolesInterface))
	for _, role := range rolesInterface {
		roleStr, ok := role.(string)
		if !ok {
			return nil, false
		}
		roles = append(roles, roleStr)
	}

	return roles, true
}
